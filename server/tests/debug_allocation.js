import db from "../config/db.js"; // Correct path relative to server root
import { allocateSeat } from "../models/ticketCollectorModel.js";

const run = async () => {
    try {
        console.log("--- Starting Debug ---");

        // 1. Check if User 1 exists
        const [users] = await db.query("SELECT user_id, email FROM users WHERE user_id = 1");
        console.log("User 1 exists?", users.length > 0 ? users[0] : "NO");

        // 2. Mock Data based on user request
        // He likely clicked a seat. I need a seat_id that is VACANT_VERIFIED/ABSENT.
        const [seats] = await db.query("SELECT seat_id, journey_date FROM seat_occupancy WHERE status IN ('VACANT_VERIFIED', 'ABSENT') LIMIT 1");

        if (seats.length === 0) {
            console.log("No ABSENT seats found to test allocation. Please mark one absent in UI first, or I can force one.");
            // Force one for testing if needed, or just stop
            return;
        }

        const seat = seats[0];
        console.log("Testing allocation on Seat:", seat);

        const details = {
            name: "Debug User",
            age: 25,
            gender: "M",
            penalty: 10
        };

        // 3. Call the function
        const result = await allocateSeat(seat.seat_id, seat.journey_date, details);
        console.log("Success:", result);

    } catch (err) {
        console.error("❌ CAUGHT ERROR:", err);
    } finally {
        process.exit();
    }
};

run();
