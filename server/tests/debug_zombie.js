import db from "../config/db.js";

const run = async () => {
    try {
        console.log("Checking for Seat 6 occupancy...");
        // 1. Find seat_id for Seat 6 in Coach 1 (assuming coach_id=1 from previous logs)
        // Or better, search for ANY seat 6.
        const [seats] = await db.query("SELECT * FROM seats WHERE seat_number = '6' LIMIT 1");
        if (seats.length === 0) { console.log("Seat 6 not found"); return; }

        // 2. Check occupancy for ANY Seat 6
        const journeyDate = "2026-01-31";
        console.log(`Checking occupancy for ALL seats with number '6' on ${journeyDate}`);

        const query = `
            SELECT so.*, s.coach_id 
            FROM seat_occupancy so
            JOIN seats s ON so.seat_id = s.seat_id
            WHERE s.seat_number = '6' 
              AND so.journey_date = ?
        `;

        const [rows] = await db.query(query, [journeyDate]);

        console.log(`Found ${rows.length} occupancy records.`);
        rows.forEach(row => {
            console.log(`[Coach ${row.coach_id}] Status: ${row.status}, PassengerID: ${row.passenger_id}`);
        });

    } catch (err) {
        console.error(err);
    } finally {
        process.exit();
    }
};

run();
