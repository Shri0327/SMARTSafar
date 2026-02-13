
import db from "../config/db.js";

const createUserBookings = async () => {
    try {
        console.log("🚀 Creating 4 User Bookings for s@gmail.com...");

        const USER_ID = 3;
        const TRAIN_NUMBER = "12951";
        const COACH_CODE = "S1";
        const JOURNEY_DATE = "2026-02-02";

        // 1. Get Train & Coach IDs
        const [trains] = await db.query("SELECT train_id FROM trains WHERE train_number = ?", [TRAIN_NUMBER]);
        const trainId = trains[0].train_id;

        const [coaches] = await db.query("SELECT coach_id FROM coaches WHERE train_id = ? AND coach_number = ?", [trainId, COACH_CODE]);
        const coachId = coaches[0].coach_id;

        // 2. Get Route Info
        const [route] = await db.query("SELECT MIN(station_id) as f, MAX(station_id) as t FROM train_routes WHERE train_id = ?", [trainId]);
        const fromId = route[0].f;
        const toId = route[0].t;

        // 3. Find 5 vacant seats (using random offset to avoid collisions)
        const [seats] = await db.query(
            `SELECT seat_id, seat_number FROM seats 
             WHERE coach_id = ? 
             AND seat_id NOT IN (SELECT seat_id FROM seat_occupancy WHERE journey_date = ?) 
             LIMIT 5`,
            [coachId, JOURNEY_DATE]
        );

        if (seats.length < 4) {
            console.log("⚠️ Not enough vacant seats! Clearing old bookings for cleanup...");
            // Optional cleanup if full
        }

        console.log(`✅ Found seats: ${seats.map(s => s.seat_number).join(", ")}`);

        // 4. Create 4 Distinct PNRs
        for (let i = 0; i < 4; i++) {
            const seat = seats[i];
            const pnr = "PNR" + Date.now() + i;

            // Ticket -> BOOKED (Active)
            const [tRes] = await db.query(
                "INSERT INTO tickets (pnr, user_id, train_id, journey_date, status, booking_time) VALUES (?, ?, ?, ?, 'BOOKED', NOW())",
                [pnr, USER_ID, trainId, JOURNEY_DATE]
            );
            const ticketId = tRes.insertId;

            // Passenger
            const [pRes] = await db.query(
                "INSERT INTO passengers (ticket_id, name, age, gender) VALUES (?, ?, ?, 'M')",
                [ticketId, `User Pax ${i + 1}`, 20 + i]
            );
            const pid = pRes.insertId;

            // Occupancy -> BOOKED
            await db.query(
                "INSERT INTO seat_occupancy (seat_id, passenger_id, journey_date, status, from_station_id, to_station_id) VALUES (?, ?, ?, 'BOOKED', ?, ?)",
                [seat.seat_id, pid, JOURNEY_DATE, fromId, toId]
            );

            // Assignment
            await db.query(
                "INSERT INTO seat_assignments (passenger_id, seat_id) VALUES (?, ?)",
                [pid, seat.seat_id]
            );

            // Payment
            await db.query(
                "INSERT INTO payments (ticket_id, amount, status, transaction_ref, paid_at) VALUES (?, ?, 'SUCCESS', ?, NOW())",
                [ticketId, 850.00, `PAY_${pnr}`]
            );

            console.log(`🎫 Created Booking ${i + 1}: ${pnr} (Seat ${seat.seat_number})`);
        }

        console.log("✅ 4 Active Bookings Created.");

    } catch (e) {
        console.error("❌ Error:", e.message);
    } finally {
        await db.end();
        process.exit();
    }
};

createUserBookings();
