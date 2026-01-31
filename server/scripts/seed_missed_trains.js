import db from "../config/db.js";

async function seedMissedTrains() {
    const connection = await db.getConnection();
    try {
        console.log("🚀 Starting Missed Train Seed...");
        await connection.beginTransaction();

        // 1. Get User (Satwik)
        const [users] = await connection.query(
            "SELECT user_id FROM users WHERE email = ? LIMIT 1",
            ["s@gmail.com"]
        );

        let userId;
        if (users.length > 0) {
            userId = users[0].user_id;
        } else {
            console.log("User not found, creating demo user...");
            const [res] = await connection.query(
                "INSERT INTO users (name, email, phone, password_hash) VALUES (?, ?, ?, ?)",
                ["Satwik", "s@gmail.com", "9999999999", "pass123"]
            );
            userId = res.insertId;
        }
        console.log(`👤 Using User ID: ${userId}`);

        // 2. Pick a Train & Route (Train 1 - Mumbai Rajdhani)
        const trainId = 1;
        const fromStationId = 2; // Mumbai Central (Start)
        const toStationId = 1;   // New Delhi (End)

        // 3. Set Date to Yesterday (so it's definitely missed)
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const journeyDate = yesterday.toISOString().split('T')[0];

        console.log(`📅 Seeding for Date: ${journeyDate}`);

        // 4. Create 15 Entries
        for (let i = 1; i <= 15; i++) {
            // PNR must be short. Database likely VARCHAR(10) or (15)
            // Use 'M' + last 9 digits of timestamp + i (1-2 digits) -> Max 12 chars
            const pnr = `M${Date.now().toString().slice(-9)}${i}`;

            // A. Create Ticket
            const [ticketRes] = await connection.query(
                `INSERT INTO tickets (pnr, user_id, train_id, journey_date, status) 
         VALUES (?, ?, ?, ?, 'BOOKED')`,
                [pnr, userId, trainId, journeyDate]
            );
            const ticketId = ticketRes.insertId;

            // B. Create Passenger
            const [passRes] = await connection.query(
                `INSERT INTO passengers (ticket_id, name, age, gender) 
         VALUES (?, ?, ?, ?)`,
                [ticketId, `Test Passenger ${i}`, 25 + i, 'M']
            );
            const passengerId = passRes.insertId;

            // C. Find a Seat (Just pick one sequentially from Coach 1 - assuming it exists and has seats)
            // For simplicity/robustness in seed, let's just pick seat_id = i (if they exist) or find real ones.
            // Better: Select verified existing seats
            const [seats] = await connection.query(
                "SELECT seat_id FROM seats WHERE coach_id = (SELECT coach_id FROM coaches WHERE train_id = ? LIMIT 1) LIMIT 1 OFFSET ?",
                [trainId, i]
            );

            let seatId;
            if (seats.length > 0) {
                seatId = seats[0].seat_id;
            } else {
                // Fallback if not enough seats in DB yet
                seatId = i;
            }

            // D. Assign Seat
            await connection.query(
                "INSERT INTO seat_assignments (passenger_id, seat_id) VALUES (?, ?)",
                [passengerId, seatId]
            );

            // E. Occupy Seat (Status BOOKED - not boarded)
            await connection.query(
                `INSERT INTO seat_occupancy (seat_id, passenger_id, from_station_id, to_station_id, journey_date, status)
         VALUES (?, ?, ?, ?, ?, 'BOOKED')`,
                [seatId, passengerId, fromStationId, toStationId, journeyDate]
            );

            // F. Payment
            await connection.query(
                `INSERT INTO payments (ticket_id, amount, status, transaction_ref, paid_at)
         VALUES (?, ?, 'SUCCESS', ?, NOW())`,
                [ticketId, 1500.00, `TXN_MISSED_${i}`]
            );

            process.stdout.write(".");
        }

        await connection.commit();
        console.log("\n✅ Successfully created 15 'Missed Train' bookings!");

    } catch (error) {
        await connection.rollback();
        console.error("\n❌ Error seeding data:", error);
    } finally {
        connection.release();
        process.exit();
    }
}

seedMissedTrains();
