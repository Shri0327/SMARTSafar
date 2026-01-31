
import db from "../config/db.js";

const debugOccupancy = async () => {
    try {
        console.log("🔍 Checking Seat Occupancy for Seat 2 in S1...");

        const TRAIN_NUMBER = "12951";
        const COACH_CODE = "S1";
        const JOURNEY_DATE = "2026-02-02";

        // 1. Get Coach and Seat ID
        const [trains] = await db.query("SELECT train_id FROM trains WHERE train_number = ?", [TRAIN_NUMBER]);
        const trainId = trains[0].train_id;

        const [coaches] = await db.query("SELECT coach_id FROM coaches WHERE train_id = ? AND coach_number = ?", [trainId, COACH_CODE]);
        const coachId = coaches[0].coach_id;

        const [seats] = await db.query("SELECT seat_id FROM seats WHERE coach_id = ? AND seat_number = '2'", [coachId]);
        if (!seats.length) {
            console.log("❌ Seat 2 not found in DB!");
            return;
        }
        const seatId = seats[0].seat_id;

        console.log(`ℹ️ Seat ID for S1-2: ${seatId}`);

        // 2. Check Occupancy
        const [occupancy] = await db.query(`
            SELECT * FROM seat_occupancy 
            WHERE seat_id = ? AND journey_date = ?
        `, [seatId, JOURNEY_DATE]);

        console.log("📄 Occupancy Records:", occupancy);

        if (occupancy.length > 1) {
            console.log("⚠️ MULTIPLE RECORDS FOUND! This causes duplication in the UI.");
        } else {
            console.log("✅ Single record found.");
        }

    } catch (e) {
        console.error("Error:", e.message);
    } finally {
        await db.end();
        process.exit();
    }
};

debugOccupancy();
