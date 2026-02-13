import db from "../config/db.js";

const run = async () => {
    try {
        console.log("Fixing Schema...");
        // Modify status to VARCHAR to accept 'BOARDED', 'ALLOCATED', etc.
        await db.query("ALTER TABLE seat_occupancy MODIFY COLUMN status VARCHAR(50) DEFAULT 'AVAILABLE'");
        console.log("✅ seat_occupancy status column updated to VARCHAR(50)");

        process.exit(0);
    } catch (err) {
        console.error("❌ Schema Fix Failed:", err);
        process.exit(1);
    }
};

run();
