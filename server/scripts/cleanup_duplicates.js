import db from "../config/db.js";

const cleanupDuplicates = async () => {
    try {
        console.log("🧹 Cleaning up duplicate seat_occupancy rows...");

        // Find and delete VACANT_VERIFIED rows that have a corresponding BOOKED/BOARDED row
        const [result] = await db.query(`
            DELETE so1 FROM seat_occupancy so1
            INNER JOIN seat_occupancy so2 
                ON so1.seat_id = so2.seat_id 
                AND so1.journey_date = so2.journey_date
                AND so1.status = 'VACANT_VERIFIED'
                AND so2.status IN ('BOOKED', 'BOARDED', 'REBOOKED', 'NOT_BOARDED', 'ALLOCATED')
        `);

        console.log(`✅ Deleted ${result.affectedRows} duplicate VACANT_VERIFIED rows`);

    } catch (e) {
        console.error("❌ Error:", e.message);
    } finally {
        await db.end();
        process.exit();
    }
};

cleanupDuplicates();
