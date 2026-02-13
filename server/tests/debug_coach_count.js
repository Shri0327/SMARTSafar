import db from "../config/db.js";

const countCoaches = async () => {
    try {
        console.log("Checking Coach Counts...");

        // Check for Train 1 and 2 (from previous assignment)
        const [rows] = await db.query(
            `SELECT train_id, COUNT(*) as coach_count 
             FROM coaches 
             WHERE train_id IN (1, 2) 
             GROUP BY train_id`
        );

        if (rows.length === 0) {
            console.log("❌ No coaches found for Train 1 or 2!");
        } else {
            console.table(rows);
        }

        // Also peek at the actual coach numbers to see what they look like
        const [details] = await db.query(
            `SELECT train_id, coach_number, class_code 
             FROM coaches 
             WHERE train_id IN (1, 2) 
             ORDER BY train_id, coach_number
             LIMIT 20`
        );
        console.log("\nSample Coaches:");
        console.table(details);

    } catch (err) {
        console.error("❌ Error:", err.message);
    } finally {
        process.exit();
    }
};

countCoaches();
