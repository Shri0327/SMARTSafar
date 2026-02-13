
import db from "../config/db.js";
import TrainModel from "../models/trainModel.js";

const trainModel = new TrainModel();

const reproduce = async () => {
    try {
        console.log("🚀 Double Booking Reproduction Script");

        const TRAIN_NUMBER = "12951";
        const COACH_CODE = "S1";
        const JOURNEY_DATE = "2026-02-02";

        // 1. Get Route & Create a Collision Scenario
        // Valid Route for 12951: Mumbai Central (MMCT) -> New Delhi (NDLS)
        // Let's assume Station IDs: MMCT=1, NDLS=5.
        // If I book MMCT(1)->NDLS(5).
        // Then check availability for MMCT(1)->NDLS(5).

        // Let's find real station IDs for train 12951
        const [train] = await db.query("SELECT train_id FROM trains WHERE train_number=?", [TRAIN_NUMBER]);
        const trainId = train[0].train_id;

        const [route] = await db.query(`
            SELECT s.station_id, s.station_name, tr.sequence_number 
            FROM train_routes tr
            JOIN stations s ON s.station_id = tr.station_id
            WHERE tr.train_id = ?
            ORDER BY tr.sequence_number
        `, [trainId]);

        const startStn = route[0]; // First station
        const endStn = route[route.length - 1]; // Last station

        console.log(`Route: ${startStn.station_name} (${startStn.station_id}) -> ... -> ${endStn.station_name} (${endStn.station_id})`);

        // 2. Pick a seat that is DEFINITELY booked
        // In previous step we created bookings for seats. Let's find one.
        const [occupied] = await db.query(`
            SELECT s.seat_id, s.seat_number 
            FROM seat_occupancy so
            JOIN seats s ON s.seat_id = so.seat_id
            WHERE so.journey_date = ? AND so.status = 'BOOKED'
            LIMIT 1
        `, [JOURNEY_DATE]);

        if (!occupied.length) {
            console.log("No booked seats found to test against. Run create_user_bookings.js first.");
            return;
        }

        const bookedSeat = occupied[0];
        console.log(`⚠️ Testing Availability for ALREADY BOOKED Seat: ${bookedSeat.seat_number} (ID: ${bookedSeat.seat_id})`);

        // 3. Ask API: Is this seat available?
        // We ask for the FULL route (Start -> End) so it SHOULD overlap with any existing booking.
        const availableSeats = await trainModel.getAvailableSeats({
            trainId,
            journeyDate: JOURNEY_DATE,
            fromStationId: startStn.station_id,
            toStationId: endStn.station_id,
            classCode: COACH_CODE
        });

        // 4. Check if the booked seat appears in available list
        const isDoubleBookable = availableSeats.find(s => s.seat_id === bookedSeat.seat_id);

        if (isDoubleBookable) {
            console.error(`❌ CRITICAL FAILURE: Seat ${bookedSeat.seat_number} is improperly shown as AVAILABLE! Double booking is possible.`);
            console.log(`   Reason: Logic likely compares Station IDs (${startStn.station_id} vs ${endStn.station_id}) instead of Route Sequence.`);
        } else {
            console.log(`✅ Success: Seat ${bookedSeat.seat_number} is correctly hidden.`);
        }

    } catch (e) {
        console.error(e);
    } finally {
        await db.end();
        process.exit();
    }
};

reproduce();
