
import db from "../config/db.js";

const fixH1Seats = async () => {
    try {
        console.log("🚀 Adding seats for H1 Coach...");

        // 1. Get Coach ID for H1 of Train 12951 (Train ID 1)
        // Based on previous debug, H1 is Coach ID 35 for Train ID 1
        const trainId = 1;
        const coachNumber = 'H1';

        const [coaches] = await db.query("SELECT coach_id FROM coaches WHERE train_id = ? AND coach_number = ?", [trainId, coachNumber]);

        if (!coaches.length) {
            console.error("❌ H1 Coach not found. Please verify data.");
            return;
        }

        const coachId = coaches[0].coach_id;
        console.log(`✅ Found H1 Coach ID: ${coachId}`);

        // 2. Insert 24 seats (Standard for 1A)
        const seats = [];
        for (let i = 1; i <= 24; i++) {
            seats.push([coachId, i, 'B']); // B for Berth/Cabin
        }

        const [res] = await db.query(
            "INSERT INTO seats (coach_id, seat_number, seat_type) VALUES ?",
            [seats]
        );

        console.log(`✅ Added ${res.affectedRows} seats to H1.`);

    } catch (e) {
        console.error("❌ Error:", e.message);
    } finally {
        await db.end();
        process.exit();
    }
};

fixH1Seats();
