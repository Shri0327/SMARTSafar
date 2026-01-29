
import db from "../config/db.js";

const run = async () => {
    try {
        console.log("🌱 STARTING SEED BOOKING PROCESS...");

        // 1. Get User ID
        const [users] = await db.query("SELECT user_id FROM users LIMIT 1");
        if (users.length === 0) throw new Error("No users found to assign bookings to.");
        const userId = users[0].user_id;

        // 2. Get Targets (Trains 11007, 12124)
        const [trains] = await db.query("SELECT train_id, train_number FROM trains WHERE train_number IN ('11007', '12124')");
        if (trains.length === 0) throw new Error("Target trains not found.");

        const today = new Date();

        for (const train of trains) {
            console.log(`\n🚂 Seeding Train: ${train.train_number}`);

            // Loop next 5 days
            for (let i = 0; i < 5; i++) {
                const jDate = new Date(today);
                jDate.setDate(today.getDate() + i);
                const dateStr = jDate.toISOString().split('T')[0];

                console.log(`   📅 Date: ${dateStr}`);

                // Get Route Info (for occupancy)
                const [route] = await db.query(`SELECT MIN(station_id) as src, MAX(station_id) as dst FROM train_routes WHERE train_id=?`, [train.train_id]);
                const { src, dst } = route[0];

                // Get Random Seats (e.g., 5-10 seats per day)
                const seatsCount = Math.floor(Math.random() * 6) + 5; // 5 to 10
                const [seats] = await db.query(
                    `SELECT s.seat_id, c.coach_number, s.seat_number 
                     FROM seats s 
                     JOIN coaches c ON s.coach_id = c.coach_id 
                     WHERE c.train_id = ? 
                     ORDER BY RAND() LIMIT ?`,
                    [train.train_id, seatsCount]
                );

                for (const seat of seats) {
                    try {
                        // Check if occupied
                        const [occ] = await db.query("SELECT * FROM seat_occupancy WHERE seat_id=? AND journey_date=?", [seat.seat_id, dateStr]);
                        if (occ.length > 0) continue;

                        const pnr = `TCTEST${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 100)}`;

                        // Create Ticket
                        const [tRes] = await db.query(
                            "INSERT INTO tickets (pnr, user_id, train_id, journey_date, status, booking_time) VALUES (?, ?, ?, ?, 'BOOKED', NOW())",
                            [pnr, userId, train.train_id, dateStr]
                        );

                        // Create Passenger
                        const [pRes] = await db.query(
                            "INSERT INTO passengers (ticket_id, name, age, gender) VALUES (?, ?, ?, ?)",
                            [tRes.insertId, `TestPass ${Math.floor(Math.random() * 1000)}`, 20 + Math.floor(Math.random() * 40), Math.random() > 0.5 ? 'M' : 'F']
                        );

                        // Create Occupancy
                        await db.query(
                            "INSERT INTO seat_occupancy (seat_id, journey_date, status, passenger_id, from_station_id, to_station_id) VALUES (?, ?, 'BOOKED', ?, ?, ?)",
                            [seat.seat_id, dateStr, pRes.insertId, src, dst]
                        );

                        // process.stdout.write(".");
                    } catch (e) {
                        // ignore dups
                    }
                }
                console.log(`      ✅ Booked ${seats.length} seats.`);
            }
        }
        console.log("\n✨ Verification Data Seeded Successfully!");
        process.exit(0);

    } catch (err) {
        console.error("FAILED:", err);
        process.exit(1);
    }
};

run();
