import db from "../config/db.js";
import { allocateSeat } from "../models/ticketCollectorModel.js";

const run = async () => {
    try {
        console.log("--- DEBUG ALLOCATION ERROR ---");

        // 1. Ensure User 1 exists (fallback used in model)
        const [u] = await db.query("SELECT user_id FROM users WHERE user_id=1");
        if (!u.length) {
            console.warn("User 1 missing! Creating dummy user 1...");
            await db.query("INSERT INTO users (user_id, username, email, password_hash) VALUES (1, 'system_tc', 'system@tc.com', 'nopass')");
        }

        // 2. Find a suitable Seat (must be VACANT or ABSENT or even BOOKED if we force it)
        // Let's force-pick a seat to test on.
        const [seats] = await db.query("SELECT seat_id, journey_date FROM seat_occupancy LIMIT 1");
        if (!seats.length) {
            console.error("No seats in seat_occupancy to test with.");
            return;
        }
        const seat = seats[0];
        console.log("Testing on Seat:", seat.seat_id, "Date:", seat.journey_date);

        // 3. Mark it ABSENT first (to validly test the flow)
        await db.query("UPDATE seat_occupancy SET status='VACANT_VERIFIED' WHERE seat_id=? AND journey_date=?", [seat.seat_id, seat.journey_date]);

        // 4. Attempt Allocation
        const payload = {
            name: "Debug Bot",
            age: 99,
            gender: "M",
            penalty: 100
        };

        const result = await allocateSeat(seat.seat_id, seat.journey_date, payload);
        console.log("✅ SUCCESS:", result);

    } catch (err) {
        console.error("❌ FAILED:", err);
    } finally {
        process.exit();
    }
};

run();
