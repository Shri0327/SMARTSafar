import db from "../config/db.js";

const debugQuery = async () => {
    try {
        console.log("Testing Model Query...");
        const tcId = 1; // Known valid ID

        const [rows] = await db.query(
            `SELECT t.train_id, t.train_number, t.train_name,
                    ta.journey_date, ta.status
             FROM tc_assignments ta
             JOIN trains t ON ta.train_id = t.train_id
             WHERE ta.tc_id = ?
             ORDER BY ta.journey_date ASC`,
            [tcId]
        );
        console.log("✅ Query Success!");
        console.log("Rows:", rows.length);
        if (rows.length > 0) console.log(rows[0]);

    } catch (err) {
        console.error("❌ Query Failed:", err.message);
    } finally {
        process.exit();
    }
};

debugQuery();
