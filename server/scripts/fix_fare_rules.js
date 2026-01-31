
import db from "../config/db.js";

const fixFareRules = async () => {
    try {
        console.log("🚀 Fixing Fare Rules...");

        const rulesToAdd = [
            { train_id: 1, class_code: '1A', price: 5.00 },
            { train_id: 2, class_code: '1A', price: 5.00 }
        ];

        for (const rule of rulesToAdd) {
            // Check if exists
            const [exists] = await db.query(
                "SELECT fare_id FROM fare_rules WHERE train_id = ? AND class_code = ?",
                [rule.train_id, rule.class_code]
            );

            if (exists.length === 0) {
                console.log(`➕ Adding 1A Fare for Train ${rule.train_id}...`);
                await db.query(
                    "INSERT INTO fare_rules (train_id, class_code, price_per_km) VALUES (?, ?, ?)",
                    [rule.train_id, rule.class_code, rule.price]
                );
            } else {
                console.log(`✅ 1A Fare for Train ${rule.train_id} already exists.`);
            }
        }

        console.log("✅ Fare Rules Updated Successfully!");

    } catch (error) {
        console.error("❌ Error:", error.message);
    } finally {
        await db.end();
        process.exit();
    }
};

fixFareRules();
