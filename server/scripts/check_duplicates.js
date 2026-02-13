
import db from "../config/db.js";

const checkDuplicates = async () => {
    try {
        console.log("🔍 Checking for duplicate seats in S1...");

        const TRAIN_NUMBER = "12951";
        const COACH_CODE = "S1";

        // 1. Get Coach ID
        const [trains] = await db.query("SELECT train_id FROM trains WHERE train_number = ?", [TRAIN_NUMBER]);
        if (!trains.length) throw new Error("Train not found");
        const trainId = trains[0].train_id;

        const [coaches] = await db.query("SELECT coach_id FROM coaches WHERE train_id = ? AND coach_number = ?", [trainId, COACH_CODE]);
        if (!coaches.length) throw new Error("Coach S1 not found");
        const coachId = coaches[0].coach_id;

        console.log(`ℹ️ Coach ID for S1: ${coachId}`);

        // 2. Check for Duplicates
        const [rows] = await db.query(`
            SELECT seat_number, COUNT(*) as count, GROUP_CONCAT(seat_id) as ids
            FROM seats
            WHERE coach_id = ?
            GROUP BY seat_number
            HAVING count > 1
        `, [coachId]);

        if (rows.length > 0) {
            console.log("❌ Found Duplicates:", rows);

            // 3. Drill down on Seat 2
            if (rows.find(r => r.seat_number == '2')) {
                const [details] = await db.query("SELECT seat_id, seat_number, seat_type FROM seats WHERE coach_id = ? AND seat_number = '2'", [coachId]);
                console.log("   Details for Seat 2:", details);
            }

        } else {
            console.log("✅ No duplicate seat numbers found in S1.");
        }

    } catch (e) {
        console.error("Error:", e.message);
    } finally {
        await db.end();
        process.exit();
    }
};

checkDuplicates();

