import db from "../config/db.js";

class BookingModel {
  // Resolve booking-db user_id using email from JWT
  async getUserIdByEmail(email) {
    const [rows] = await db.query(
      `SELECT user_id FROM users WHERE email = ? LIMIT 1`,
      [email]
    );
    return rows[0]?.user_id || null;
  }

  // Simple PNR generator
  generatePNR() {
    return "PNR" + Date.now().toString().slice(-10);
  }

  async getBookingByPNR(pnr, userId) {
    const [tickets] = await db.query(
      `
      SELECT
        t.ticket_id,
        t.pnr,
        t.user_id,
        t.train_id,
        tr.train_number,
        tr.train_name,
        t.journey_date,
        t.status,
        t.booking_time,
        p.payment_id,
        p.amount,
        p.status AS payment_status,
        p.transaction_ref,
        p.paid_at
      FROM tickets t
      JOIN trains tr ON tr.train_id = t.train_id
      LEFT JOIN payments p ON p.ticket_id = t.ticket_id
      WHERE t.pnr = ?
        AND t.user_id = ?
      LIMIT 1
      `,
      [pnr, Number(userId)]
    );

    if (tickets.length === 0) return null;

    const ticket = tickets[0];

    const [passengers] = await db.query(
      `
      SELECT
        ps.passenger_id,
        ps.name,
        ps.age,
        ps.gender,
        s.seat_id,
        s.seat_number,
        c.coach_number,
        c.class_code,
        so.from_station_id,
        sf.station_name AS from_station,
        so.to_station_id,
        st.station_name AS to_station,
        so.status AS seat_status
      FROM passengers ps
      LEFT JOIN seat_assignments sa ON sa.passenger_id = ps.passenger_id
      LEFT JOIN seats s ON s.seat_id = sa.seat_id
      LEFT JOIN coaches c ON c.coach_id = s.coach_id
      LEFT JOIN seat_occupancy so ON so.passenger_id = ps.passenger_id
      LEFT JOIN stations sf ON sf.station_id = so.from_station_id
      LEFT JOIN stations st ON st.station_id = so.to_station_id
      WHERE ps.ticket_id = ?
      ORDER BY ps.passenger_id
      `,
      [ticket.ticket_id]
    );

    return { ticket, passengers };
  }

  async checkout({
    userId,
    trainId,
    journeyDate,
    fromStationId,
    toStationId,
    passengers,
    selectedSeatIds,
    amount,
  }) {
    const conn = await db.getConnection();

    try {
      await conn.beginTransaction();

      if (!passengers?.length) throw new Error("Passengers required");
      if (!selectedSeatIds?.length) throw new Error("Seats required");
      if (passengers.length !== selectedSeatIds.length)
        throw new Error("Passenger count mismatch");

      const pnr = this.generatePNR();

      /* 1️⃣ HARD LOCK OCCUPANCY ROWS */
      for (const seatId of selectedSeatIds) {
        const [locked] = await conn.query(
          `
          SELECT so.occupancy_id
          FROM seat_occupancy so
          WHERE so.seat_id = ?
            AND so.journey_date = ?
            AND so.status IN ('BOOKED','BOARDED','REBOOKED')
            AND NOT (
              so.to_station_id <= ?
              OR so.from_station_id >= ?
            )
          FOR UPDATE
          `,
          [
            Number(seatId),
            journeyDate,
            Number(fromStationId),
            Number(toStationId),
          ]
        );

        if (locked.length > 0) {
          throw new Error(`Seat ${seatId} just got booked by someone else`);
        }
      }

      /* 2️⃣ HARD LOCK PHYSICAL SEATS (phantom prevention) */
      await conn.query(
        `
        SELECT seat_id
        FROM seats
        WHERE seat_id IN (?)
        FOR UPDATE
        `,
        [selectedSeatIds.map(Number)]
      );

      /* 3️⃣ CREATE TICKET */
      const [ticketRes] = await conn.query(
        `
        INSERT INTO tickets (pnr, user_id, train_id, journey_date, status)
        VALUES (?, ?, ?, ?, 'BOOKED')
        `,
        [pnr, Number(userId), Number(trainId), journeyDate]
      );

      const ticketId = ticketRes.insertId;

      /* 4️⃣ PASSENGERS */
      const passengerIds = [];
      for (const p of passengers) {
        const [pr] = await conn.query(
          `
          INSERT INTO passengers (ticket_id, name, age, gender)
          VALUES (?, ?, ?, ?)
          `,
          [ticketId, p.name, p.age ?? null, p.gender ?? null]
        );
        passengerIds.push(pr.insertId);
      }

      /* 5️⃣ SEAT ASSIGNMENTS + OCCUPANCY */
      for (let i = 0; i < passengerIds.length; i++) {
        await conn.query(
          `
          INSERT INTO seat_assignments (passenger_id, seat_id)
          VALUES (?, ?)
          `,
          [passengerIds[i], selectedSeatIds[i]]
        );

        await conn.query(
          `
          INSERT INTO seat_occupancy
          (seat_id, passenger_id, from_station_id, to_station_id, journey_date, status)
          VALUES (?, ?, ?, ?, ?, 'BOOKED')
          `,
          [
            selectedSeatIds[i],
            passengerIds[i],
            fromStationId,
            toStationId,
            journeyDate,
          ]
        );
      }

      /* 6️⃣ PAYMENT */
      await conn.query(
        `
        INSERT INTO payments (ticket_id, amount, status, transaction_ref, paid_at)
        VALUES (?, ?, 'SUCCESS', ?, NOW())
        `,
        [ticketId, Number(amount ?? 0), `TXN_${pnr}`]
      );

      await conn.commit();

      return { ticketId, pnr, status: "BOOKED" };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

async cancelByPNR({ pnr, userId }) {
  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    const [tickets] = await conn.query(
      `
      SELECT ticket_id, journey_date, status
      FROM tickets
      WHERE pnr = ? AND user_id = ?
      FOR UPDATE
      `,
      [pnr, Number(userId)]
    );

    if (tickets.length === 0) {
      throw new Error("PNR not found (or not owned by you)");
    }

    const ticket = tickets[0];

    if (ticket.status === "CANCELLED") {
      await conn.commit();
      return { alreadyCancelled: true, ticketId: ticket.ticket_id, totalRefund: 0 };
    }

    const [payRows] = await conn.query(
      `
      SELECT amount, status
      FROM payments
      WHERE ticket_id = ?
      ORDER BY payment_id DESC
      LIMIT 1
      `,
      [ticket.ticket_id]
    );

    const paidAmount = Number(payRows[0]?.amount || 0);

    const today = new Date();
    const journey = new Date(ticket.journey_date);
    today.setHours(0, 0, 0, 0);
    journey.setHours(0, 0, 0, 0);

    let refundPercent = 0.8;
    if (today.getTime() === journey.getTime()) refundPercent = 0.5;
    if (today.getTime() > journey.getTime()) refundPercent = 0.0;

    const totalRefund = Math.round(paidAmount * refundPercent * 100) / 100;

    const [passengers] = await conn.query(
      `
      SELECT passenger_id
      FROM passengers
      WHERE ticket_id = ?
      FOR UPDATE
      `,
      [ticket.ticket_id]
    );

    if (passengers.length === 0) {
      throw new Error("No passengers found for this ticket");
    }

    const passengerIds = passengers.map((p) => p.passenger_id);
    const placeholders = passengerIds.map(() => "?").join(",");

    await conn.query(
      `
      UPDATE seat_occupancy
      SET status = 'CANCELLED'
      WHERE passenger_id IN (${placeholders})
        AND journey_date = ?
      `,
      [...passengerIds, ticket.journey_date]
    );

    await conn.query(
      `
      UPDATE tickets
      SET status = 'CANCELLED'
      WHERE ticket_id = ?
      `,
      [ticket.ticket_id]
    );

    const perPassengerRefund =
      Math.round((totalRefund / passengers.length) * 100) / 100;

    for (const p of passengers) {
      const [exists] = await conn.query(
        `SELECT refund_id FROM refunds WHERE passenger_id=? AND refund_type='NORMAL_CANCEL' LIMIT 1`,
        [p.passenger_id]
      );

      if (exists.length === 0) {
        await conn.query(
          `
          INSERT INTO refunds (passenger_id, amount, refund_type, status, processed_at)
          VALUES (?, ?, 'NORMAL_CANCEL', 'INITIATED', NULL)
          `,
          [p.passenger_id, perPassengerRefund]
        );
      }
    }

    await conn.commit();

    return {
      alreadyCancelled: false,
      ticketId: ticket.ticket_id,
      refundPercent,
      paidAmount,
      totalRefund,
      perPassengerRefund,
      passengerCount: passengers.length,
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

}

export default BookingModel;
