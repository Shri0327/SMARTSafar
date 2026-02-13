
import db from "../config/db.js";

const debugCoaches = async () => {
    try {
        console.log("🚀 Debugging Coach Data...");

        const trainNumber = "12951";
        const journeyDate = "2026-02-02";

        // 1. Resolve Train ID
        const [trains] = await db.query("SELECT train_id FROM trains WHERE train_number = ?", [trainNumber]);
        if (!trains.length) {
            console.error("❌ Train not found!");
            return;
        }
        const trainId = trains[0].train_id;
        console.log(`✅ Train ID: ${trainId}`);

        // 2. Fetch Coaches directly (No seats join first)
        const [allCoaches] = await db.query("SELECT * FROM coaches WHERE train_id = ?", [trainId]);
        console.log("📋 All Coaches in DB:", allCoaches.map(c => c.coach_number));

        // 3. Run the exact query used in getCoachesList
        const [rows] = await db.query(
            `SELECT c.coach_id, c.coach_number,
            COUNT(s.seat_id) as total_seats,
            COUNT(CASE WHEN so.status = 'BOARDED' THEN 1 END) as verified_count
     FROM coaches c
     JOIN seats s ON c.coach_id = s.coach_id
     LEFT JOIN seat_occupancy so
       ON s.seat_id = so.seat_id AND so.journey_date = ?
     WHERE c.train_id = ?
     GROUP BY c.coach_id
     ORDER BY c.coach_number`,
            [journeyDate, trainId]
        );

        console.log("🛠️ API Query Result:", rows.map(r => ({ number: r.coach_number, seats: r.total_seats })));

        // 4. Check if H1 exists and has seats
        const h1 = allCoaches.find(c => c.coach_number === 'H1');
        if (h1) {
            const [h1Seats] = await db.query("SELECT count(*) as count FROM seats WHERE coach_id = ?", [h1.coach_id]);
            console.log(`🔍 H1 Coach ID: ${h1.coach_id}, Seat Count: ${h1Seats[0].count}`);
        } else {
            console.log("⚠️ H1 Coach NOT found in 'coaches' table for this train.");
        }

    } catch (e) {
        console.error(e);
    } finally {
        await db.end();
        process.exit();
    }
};

debugCoaches();
