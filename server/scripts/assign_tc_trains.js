import db from "../config/db.js";

const run = async () => {
    try {
        const empCode = 'emp001';

        // 1. Find or Create TC
        let [tcs] = await db.query("SELECT tc_id FROM tc WHERE employee_code = ?", [empCode]);
        let tcId;

        if (tcs.length === 0) {
            console.log(`TC ${empCode} not found. Creating...`);
            const [res] = await db.query(
                "INSERT INTO tc (name, employee_code, password_hash, station_id) VALUES (?, ?, ?, ?)",
                ["Admin TC", empCode, "password", 1] // Assuming station_id 1 exists
            );
            tcId = res.insertId;
        } else {
            tcId = tcs[0].tc_id;
            console.log(`TC ${empCode} found (ID: ${tcId})`);
        }

        // 2. Find Trains (11007 and one other)
        const [trains] = await db.query(
            "SELECT train_id, train_number, train_name FROM trains WHERE train_number IN ('11007', '12124')"
        );

        if (trains.length === 0) {
            // Fallback if specific trains don't exist, just get any 2
            console.log("Specific trains not found, fetching any 2 trains...");
            const [anyTrains] = await db.query("SELECT train_id, train_number, train_name FROM trains LIMIT 2");
            if (anyTrains.length === 0) throw new Error("No trains found in DB");

            // Update our target list
            trains.push(...anyTrains);
        }

        console.log("Assigning Trains:", trains.map(t => `${t.train_number} - ${t.train_name}`).join(", "));

        // 3. Clear existing assignments
        await db.query("DELETE FROM tc_assignments WHERE tc_id = ?", [tcId]);
        console.log("Cleared old assignments.");

        // 4. Assign
        // Need a journey_date. Let's assign for next 7 days? 
        // Or does assignment just link TC to Train generally? 
        // Checking schema via logic: usually specific dates or generic. 
        // Let's assume generic if table allows, OR check schema first.
        // Wait, let's peek at table schema quickly.
        // The previous `checkTcAssignment` query used `journey_date`.
        // "SELECT * FROM tc_assignments WHERE tc_id = ? AND train_id = ? AND journey_date = ?"
        // So assignments are Date Specific! 

        const dates = [];
        const today = new Date();
        for (let i = 0; i < 7; i++) {
            const d = new Date(today);
            d.setDate(today.getDate() + i);
            dates.push(d.toISOString().split('T')[0]);
        }

        for (const train of trains) {
            for (const date of dates) {
                await db.query(
                    "INSERT INTO tc_assignments (tc_id, train_id, journey_date) VALUES (?, ?, ?)",
                    [tcId, train.train_id, date]
                );
            }
        }

        console.log(`✅ Successfully assigned ${trains.length} trains to ${empCode} for next 7 days.`);
        process.exit(0);

    } catch (err) {
        console.error("Error:", err);
        process.exit(1);
    }
};

run();
