import db from "../config/db.js";

const run = async () => {
    try {
        const journeyDate = "2026-01-31";
        console.log(`Dumping ALL occupancy for ${journeyDate}...`);

        const [rows] = await db.query("SELECT * FROM seat_occupancy WHERE journey_date = ?", [journeyDate]);

        console.log(`Found ${rows.length} records.`);
        if (rows.length > 0) {
            console.log("Sample Row:", rows[0]);
            // Check for any NULL passenger_ids with BOOKED status
            const zombies = rows.filter(r => r.status === 'BOOKED' && !r.passenger_id);
            console.log(`Found ${zombies.length} Zombie Bookings (BOOKED + NULL Passenger).`);
            if (zombies.length > 0) console.log("Sample Zombie:", zombies[0]);
        }

    } catch (err) {
        console.error(err);
    } finally {
        process.exit();
    }
};

run();
