import db from "../config/db.js";

async function createMissedScenario() {
    const connection = await db.getConnection();
    try {
        console.log("🚀 Creating 5 'Missed Train' Bookings for Train 12009...");
        await connection.beginTransaction();

        // 1. Get User
        // Using 's@gmail.com' as per previous context
        const email = "s@gmail.com";
        const [users] = await connection.query(
            "SELECT user_id FROM users WHERE email = ? LIMIT 1",
            [email]
        );

        let userId;
        if (users.length > 0) {
            userId = users[0].user_id;
            console.log(`👤 User: ${email} (ID: ${userId})`);
        } else {
            console.log(`👤 Creating user available...`);
            const [res] = await connection.query(
                "INSERT INTO users (name, email, phone, password_hash) VALUES (?, ?, ?, ?)",
                ["Satwik", email, "9999999999", "pass123"]
            );
            userId = res.insertId;
        }

        // 2. Get Train 12009
        const [trains] = await connection.query("SELECT train_id FROM trains WHERE train_number = '12009'");
        if (!trains.length) {
            throw new Error("Train 12009 not found!");
        }
        const trainId = trains[0].train_id;
        console.log(`🚆 Train ID: ${trainId}`);

        // 3. Set Date to 3rd Feb (User Request)
        const journeyDate = "2026-02-03";
        console.log(`📅 Date: ${journeyDate} (Specific Date)`);

        // Get Route (Assuming Station 1 -> Station 2)
        const [route] = await connection.query(
            "SELECT station_id FROM train_routes WHERE train_id = ? ORDER BY sequence_number ASC LIMIT 2",
            [trainId]
        );
        let fromStationId = 1, toStationId = 2;
        if (route.length >= 2) {
            fromStationId = route[0].station_id;
            toStationId = route[1].station_id;
        }

        // 4. Create 5 Separate Tickets
        const createdPNRs = [];

        for (let i = 1; i <= 5; i++) {
            const pnr = `MISSED${Date.now().toString().slice(-4)}${i}`; // Unique PNR

            // A. Create Ticket
            const [tRes] = await connection.query(
                "INSERT INTO tickets (pnr, user_id, train_id, journey_date, status) VALUES (?, ?, ?, ?, 'BOOKED')",
                [pnr, userId, trainId, journeyDate]
            );
            const ticketId = tRes.insertId;

            // B. Create Passenger
            const [pRes] = await connection.query(
                "INSERT INTO passengers (ticket_id, name, age, gender) VALUES (?, ?, ?, 'M')",
                [ticketId, `Demo Pax ${i}`, 25 + i]
            );
            const passengerId = pRes.insertId;

            // C. Find a Seat (Coach C1 if available, else standard logic)
            // Just picking sequential seats to guarantee valid IDs
            // Note: In a real seed we'd check availability, but for this demo we force it.
            // We assume seats exist for this train.
            const [seats] = await connection.query(
                `SELECT s.seat_id, c.coach_number, s.seat_number 
                 FROM seats s
                 JOIN coaches c ON s.coach_id = c.coach_id
                 WHERE c.train_id = ? 
                 LIMIT 1 OFFSET ?`,
                [trainId, i + 5] // Offset to avoid collisions with previous tests
            );

            if (seats.length === 0) throw new Error("No seats found for this train!");
            const seat = seats[0];

            // D. Assign & Occupy
            await connection.query(
                "INSERT INTO seat_assignments (passenger_id, seat_id) VALUES (?, ?)",
                [passengerId, seat.seat_id]
            );

            await connection.query(
                `INSERT INTO seat_occupancy (seat_id, passenger_id, from_station_id, to_station_id, journey_date, status)
                 VALUES (?, ?, ?, ?, ?, 'BOOKED')`,
                [seat.seat_id, passengerId, fromStationId, toStationId, journeyDate]
            );

            // E. Pay
            await connection.query(
                "INSERT INTO payments (ticket_id, amount, status, transaction_ref, paid_at) VALUES (?, ?, 'SUCCESS', ?, NOW())",
                [ticketId, 1500.00, `PAY_${pnr}`]
            );

            createdPNRs.push(`${pnr} (Seat: ${seat.coach_number}-${seat.seat_number})`);
        }

        await connection.commit();
        console.log("\n✅ Generated 5 Missed Bookings:");
        createdPNRs.forEach(p => console.log(`   - ${p}`));
        console.log("\nLogin as s@gmail.com and tell the bot: 'I missed my train'");

    } catch (err) {
        await connection.rollback();
        console.error(err);
    } finally {
        connection.release();
        process.exit();
    }
}

createMissedScenario();
