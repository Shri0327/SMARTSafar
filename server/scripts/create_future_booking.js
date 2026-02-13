
import db from "../config/db.js";
import BookingModel from "../models/bookingModel.js";

const createFutureBooking = async () => {
    try {
        console.log("🚀 Starting Future Booking Creation...");

        // 1. Get User
        const [users] = await db.query("SELECT user_id, name FROM users LIMIT 1");
        if (!users.length) throw new Error("No users found");
        const user = users[0];
        console.log(`👤 User: ${user.name} (ID: ${user.user_id})`);

        // 2. Get Train
        const [trains] = await db.query("SELECT train_id, train_name, train_number FROM trains LIMIT 1");
        if (!trains.length) throw new Error("No trains found");
        const train = trains[0];
        console.log(`🚆 Train: ${train.train_name} (${train.train_number})`);

        // 3. Get Route (Source -> Destination)
        const [routes] = await db.query("SELECT station_id FROM train_routes WHERE train_id = ? ORDER BY sequence_number ASC", [train.train_id]);
        if (routes.length < 2) throw new Error("Train has insufficient stops");

        const fromStationId = routes[0].station_id;
        const toStationId = routes[routes.length - 1].station_id;
        console.log(`📍 Route: Station ${fromStationId} -> Station ${toStationId}`);

        // 4. Set Future Date (Tomorrow)
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const journeyDate = tomorrow.toISOString().split('T')[0];
        console.log(`📅 Journey Date: ${journeyDate}`);

        // 5. Find Available Seat
        // We need a seat that is NOT booked for this date.
        // Simplified: Just pick a seat from the train's coaches.
        const [seats] = await db.query(`
            SELECT s.seat_id, s.seat_number, c.coach_number, c.class_code 
            FROM seats s
            JOIN coaches c ON c.coach_id = s.coach_id
            WHERE c.train_id = ?
            LIMIT 1
        `, [train.train_id]);

        if (!seats.length) throw new Error("No seats found for this train");
        const seat = seats[0];
        console.log(`💺 Seat: ${seat.seat_number} (${seat.class_code} - ${seat.coach_number})`);

        // 6. Checkout
        const bookingModel = new BookingModel();
        const result = await bookingModel.checkout({
            userId: user.user_id,
            trainId: train.train_id,
            journeyDate: journeyDate,
            fromStationId: fromStationId,
            toStationId: toStationId,
            passengers: [{ name: "Test Traveler", age: 25, gender: "M" }],
            selectedSeatIds: [seat.seat_id],
            amount: 500
        });

        console.log("✅ Booking Successful!");
        console.log(result);

    } catch (error) {
        console.error("❌ Error:", error.message);
    } finally {
        await db.end(); // Close connection
        process.exit();
    }
};

createFutureBooking();
