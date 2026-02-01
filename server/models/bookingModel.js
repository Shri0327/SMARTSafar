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
    return Date.now().toString().slice(-10);
  }

  async getUserBookings(userId) {
    const [rows] = await db.query(
      `
      SELECT 
        t.ticket_id, 
        t.pnr, 
        t.journey_date, 
        t.status, 
        t.booking_time,
        tr.train_number, 
        tr.train_name,
        (SELECT amount FROM payments WHERE ticket_id = t.ticket_id LIMIT 1) as amount,
        (SELECT COUNT(*) FROM passengers WHERE ticket_id = t.ticket_id) as passenger_count,
        -- Attempt to get stations from first passenger
        (SELECT s.station_name FROM stations s 
         WHERE s.station_id = (
             SELECT so.from_station_id FROM seat_occupancy so 
             JOIN passengers p ON p.passenger_id = so.passenger_id 
             WHERE p.ticket_id = t.ticket_id LIMIT 1
         )
        ) as from_station,
        (SELECT s.station_name FROM stations s 
         WHERE s.station_id = (
             SELECT so.to_station_id FROM seat_occupancy so 
             JOIN passengers p ON p.passenger_id = so.passenger_id 
             WHERE p.ticket_id = t.ticket_id LIMIT 1
         )
        ) as to_station
      FROM tickets t
      JOIN trains tr ON tr.train_id = t.train_id
      WHERE t.user_id = ?
      ORDER BY t.journey_date DESC, t.booking_time DESC
      `,
      [userId]
    );
    return rows;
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
        p.transaction_ref,
        p.paid_at,
        COALESCE((
          SELECT SUM(r.amount)
          FROM refunds r
          JOIN passengers p ON p.passenger_id = r.passenger_id
          WHERE p.ticket_id = t.ticket_id
        ), 0) AS total_refund_amount,
        (
          SELECT r.status
          FROM refunds r
          JOIN passengers p ON p.passenger_id = r.passenger_id
          WHERE p.ticket_id = t.ticket_id
          ORDER BY r.refund_id DESC
          LIMIT 1
        ) AS refund_status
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
        so.status AS seat_status,
        st.station_name AS to_station,
        so.status AS seat_status,
        ts.departure_time,
        r.amount AS refund_amount,
        r.status AS refund_status
      FROM passengers ps
      LEFT JOIN refunds r ON r.passenger_id = ps.passenger_id
      LEFT JOIN seat_assignments sa ON sa.passenger_id = ps.passenger_id
      LEFT JOIN seats s ON s.seat_id = sa.seat_id
      LEFT JOIN coaches c ON c.coach_id = s.coach_id
      LEFT JOIN seat_occupancy so ON so.passenger_id = ps.passenger_id
      LEFT JOIN stations sf ON sf.station_id = so.from_station_id
      LEFT JOIN stations st ON st.station_id = so.to_station_id
      LEFT JOIN train_schedule ts ON ts.train_id = ? AND ts.station_id = so.from_station_id AND ts.journey_date = so.journey_date
      WHERE ps.ticket_id = ?
      ORDER BY ps.passenger_id
      `,
      [ticket.train_id, ticket.ticket_id]
    );

    // Hoist departure_time to ticket level if available
    if (passengers.length > 0 && passengers[0].departure_time) {
      ticket.departure_time = passengers[0].departure_time;
    }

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

        // Try to update existing VACANT_VERIFIED row first
        const [updateResult] = await conn.query(
          `UPDATE seat_occupancy 
           SET status = 'BOOKED', 
               passenger_id = ?,
               from_station_id = ?,
               to_station_id = ?
           WHERE seat_id = ? AND journey_date = ? AND status = 'VACANT_VERIFIED'`,
          [passengerIds[i], fromStationId, toStationId, selectedSeatIds[i], journeyDate]
        );

        // Only INSERT if no VACANT_VERIFIED row was updated
        if (updateResult.affectedRows === 0) {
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

      // 1. Lock Ticket & Get departure info
      const [tickets] = await conn.query(
        `
        SELECT
            t.ticket_id,
            t.journey_date,
            t.status,
            ts.departure_time,
            t.train_id
        FROM tickets t
        LEFT JOIN seat_occupancy so ON so.passenger_id = (SELECT passenger_id FROM passengers WHERE ticket_id=t.ticket_id LIMIT 1)
        LEFT JOIN train_schedule ts ON ts.train_id = t.train_id AND ts.journey_date = t.journey_date AND ts.station_id = so.from_station_id
        WHERE pnr = ? AND user_id = ?
        LIMIT 1
        FOR UPDATE
      `,
        [pnr, Number(userId)]
      );

      if (tickets.length === 0) {
        throw new Error("PNR not found or not owned by you");
      }

      const ticket = tickets[0];

      if (ticket.status === "CANCELLED") {
        await conn.commit();
        return { alreadyCancelled: true, ticketId: ticket.ticket_id, totalRefund: 0 };
      }

      // 2. Fetch Payment
      const [payRows] = await conn.query(
        `SELECT amount FROM payments WHERE ticket_id = ? ORDER BY payment_id DESC LIMIT 1`,
        [ticket.ticket_id]
      );
      const paidAmount = Number(payRows[0]?.amount || 0);

      // 3. Calculate 80% Refund Rule
      const now = new Date();
      // Construct Departure Timestamp
      const jDate = new Date(ticket.journey_date);
      const [hours, mins] = (ticket.departure_time || "00:00:00").split(':').map(Number);
      const depTime = new Date(jDate);
      depTime.setHours(hours, mins, 0, 0);

      let refundPercent = 0.0;
      if (now < depTime) {
        refundPercent = 0.8; // 80% if cancelled BEFORE start
      } else {
        // Refund is 0 if train already started (unless reporting missed)
        refundPercent = 0.0;
      }

      const totalRefund = Math.round(paidAmount * refundPercent * 100) / 100;

      // 4. Update Passengers & Seats
      const [passengers] = await conn.query(
        `SELECT passenger_id FROM passengers WHERE ticket_id = ? FOR UPDATE`,
        [ticket.ticket_id]
      );

      if (passengers.length === 0) throw new Error("No passengers found");

      const passengerIds = passengers.map((p) => p.passenger_id);
      const placeholders = passengerIds.map(() => "?").join(",");

      await conn.query(
        `UPDATE seat_occupancy SET status = 'CANCELLED' WHERE passenger_id IN (${placeholders}) AND journey_date = ?`,
        [...passengerIds, ticket.journey_date]
      );

      await conn.query(
        `UPDATE tickets SET status = 'CANCELLED' WHERE ticket_id = ?`,
        [ticket.ticket_id]
      );

      // 5. Insert Refund Record
      const perPassengerRefund = Math.round((totalRefund / passengers.length) * 100) / 100;

      for (const p of passengers) {
        // Prevent duplicate refunds
        const [exists] = await conn.query(
          `SELECT refund_id FROM refunds WHERE passenger_id=? AND refund_type='NORMAL_CANCEL' LIMIT 1`,
          [p.passenger_id]
        );

        if (exists.length === 0) {
          await conn.query(
            `INSERT INTO refunds (passenger_id, amount, refund_type, status, processed_at) VALUES (?, ?, 'NORMAL_CANCEL', 'INITIATED', NULL)`,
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

  async reportMissedTrain({ pnr, userId }) {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();

      // 1. Verify User Owns PNR
      const [tickets] = await conn.query(
        "SELECT ticket_id, journey_date, train_id FROM tickets WHERE pnr = ? AND user_id = ?",
        [pnr, userId]
      );
      if (!tickets.length) throw new Error("PNR not found or access denied");
      const ticket = tickets[0];

      // 2. Fetch Passengers
      const [passengers] = await conn.query(
        "SELECT passenger_id FROM passengers WHERE ticket_id = ?",
        [ticket.ticket_id]
      );
      if (!passengers.length) throw new Error("No passengers found");
      const passengerIds = passengers.map(p => p.passenger_id);

      // 3. Mark Occupancy + Ticket
      // In real world, we check Departure Time vs NOW here.
      const placeholders = passengerIds.map(() => "?").join(",");
      await conn.query(
        `UPDATE seat_occupancy 
         SET status = 'MISSED_REPORTED' 
         WHERE passenger_id IN (${placeholders}) 
           AND journey_date = ? 
           AND status NOT IN ('CANCELLED', 'BOARDED')`,
        [...passengerIds, ticket.journey_date]
      );

      // Update Ticket Status to CANCELLED (as per user request)
      await conn.query(
        `UPDATE tickets SET status = 'CANCELLED' WHERE ticket_id = ?`,
        [ticket.ticket_id]
      );

      // 4. Initiate 50% Refund
      const [payRows] = await conn.query(
        `SELECT amount FROM payments WHERE ticket_id = ? ORDER BY payment_id DESC LIMIT 1`,
        [ticket.ticket_id]
      );
      const paidAmount = Number(payRows[0]?.amount || 0);
      const refundAmount = Math.round(paidAmount * 0.50 * 100) / 100;
      const perPassengerRefund = Math.round((refundAmount / passengers.length) * 100) / 100;

      for (const pid of passengerIds) {
        // Check duplicate
        const [exists] = await conn.query(
          "SELECT refund_id FROM refunds WHERE passenger_id=? AND refund_type='MISSED_TRAIN' LIMIT 1",
          [pid]
        );
        if (!exists.length) {
          await conn.query(
            "INSERT INTO refunds (passenger_id, amount, refund_type, status) VALUES (?, ?, 'MISSED_TRAIN', 'INITIATED')",
            [pid, perPassengerRefund]
          );
        }
      }

      await conn.commit();
      return { success: true, message: "Reported as missed. Refund initiated.", newStatus: "MISSED", refundAmount };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  async gettrainnameById(trainId) {
    const [rows] = await db.query(
      `SELECT train_name FROM trains WHERE train_id = ? LIMIT 1`,
      [trainId]
    );
    return rows[0]?.train_name || null;
  }
}

export default BookingModel;
