import db from "../config/db.js";

const run = async () => {
    try {
        console.log("Checking for seat_id in passengers...");
        await db.query("SELECT seat_id FROM passengers LIMIT 1");
        console.log("✅ SUCCESS: seat_id column exists in passengers table.");
    } catch (err) {
        console.log("❌ FAILURE: seat_id column DOES NOT exist in passengers table.");
        console.error(err.message);
    } finally {
        process.exit();
    }
};

run();
