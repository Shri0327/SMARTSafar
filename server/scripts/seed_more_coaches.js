import db from "../config/db.js";

const seedCoaches = async () => {
    try {
        console.log("Seeding Coaches for Train 1 & 2...");

        // Define standard composition
        const composition = [
            { code: 'SL', count: 10, offset: 1, base: 'S' },
            { code: '3A', count: 6, offset: 1, base: 'B' },
            { code: '2A', count: 3, offset: 1, base: 'A' },
            { code: '1A', count: 1, offset: 1, base: 'H' }
        ];

        // Train IDs to seed
        const trains = [1, 2];

        for (const trainId of trains) {
            // Check if exists first
            const [exist] = await db.query("SELECT COUNT(*) as c FROM coaches WHERE train_id = ?", [trainId]);
            if (exist[0].c > 5) {
                console.log(`Train ${trainId} already has ${exist[0].c} coaches. Skipping.`);
                continue;
            }

            console.log(`Adding coaches for Train ${trainId}...`);

            // cascade delete (manual)
            // 1. Get coach IDs
            const [cRows] = await db.query("SELECT coach_id FROM coaches WHERE train_id = ?", [trainId]);
            const cIds = cRows.map(c => c.coach_id);

            if (cIds.length > 0) {
                const plist = cIds.join(',');
                // Clear Child Tables
                await db.query(`DELETE FROM seat_assignments WHERE seat_id IN (SELECT seat_id FROM seats WHERE coach_id IN (${plist}))`);
                await db.query(`DELETE FROM seat_occupancy WHERE seat_id IN (SELECT seat_id FROM seats WHERE coach_id IN (${plist}))`);
                await db.query(`DELETE FROM seats WHERE coach_id IN (${plist})`);
            }

            await db.query("DELETE FROM coaches WHERE train_id = ?", [trainId]);

            let order = 1;
            for (const type of composition) {
                for (let i = 0; i < type.count; i++) {
                    const number = `${type.base}${type.offset + i}`;
                    await db.query(
                        "INSERT INTO coaches (train_id, coach_number, class_code) VALUES (?, ?, ?)",
                        [trainId, number, type.code]
                    );
                }
            }
        }
        console.log("✅ Coach seeding complete.");

        // Also populate seats for these new coaches
        console.log("Populating seats... (Standard 72/64 layout)");
        // Get all new coaches
        const [coaches] = await db.query("SELECT coach_id, class_code FROM coaches WHERE train_id IN (1, 2)");

        for (const coach of coaches) {
            let seats = 72;
            if (coach.class_code === '2A') seats = 48;
            if (coach.class_code === '1A') seats = 24;

            const seatValues = [];
            for (let s = 1; s <= seats; s++) {
                const berth = s % 8 === 0 ? 'SU' : s % 8 === 7 ? 'SL' : s % 8 === 1 ? 'LB' : 'MB';
                // Simplified berth logic just for filler
                seatValues.push([coach.coach_id, s, berth]);
            }

            if (seatValues.length > 0) {
                await db.query(
                    "INSERT INTO seats (coach_id, seat_number, seat_type) VALUES ?",
                    [seatValues]
                );
            }
        }
        console.log(`✅ Added seats for ${coaches.length} coaches.`);


    } catch (err) {
        console.error("❌ Error:", err);
    } finally {
        process.exit();
    }
};

seedCoaches();
