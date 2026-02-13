import db from "../config/db.js";
import { resolveTrainId, getCoachesList } from "../models/ticketCollectorModel.js";

const run = async () => {
    try {
        console.log("--- SCHEMA DEBUG START ---");

        // 1. Inspect Tables
        const tables = ["seat_occupancy", "passengers", "tickets", "seats"];
        for (const table of tables) {
            console.log(`\n[SCHEMA] ${table}:`);
            const [schema] = await db.query(`DESCRIBE ${table}`);
            console.log(schema.map(c => `${c.Field} (${c.Type})`).join(", "));
        }

        return;
        // console.log("\n--- DATA DEBUG START ---");

        // // 2. Find a relevant train-coach context
        // const trainName = "12430"; // Using known train 
        // // Or fetch dynamic if needed, but let's try to be specific to the failure case if possible
        // // Actually, let's search dynamic to be safe like last time

        // console.log("Searching for train...");
        // const [trains] = await db.query("SELECT * FROM trains LIMIT 1");
        // if (trains.length === 0) { console.log("No trains."); return; }
        // const train = trains[0];
        // const trainId = train.train_id;
        // console.log(`Using Train: ${train.train_name} (${train.train_id})`);

        // const journeyDate = "2025-01-26";
        // const coaches = await getCoachesList(trainId, journeyDate);
        // if (coaches.length === 0) { console.log("No coaches."); return; }

        // const coach = coaches[0];
        // console.log(`Using Coach: ${coach.coach_number} (${coach.coach_id})`);

        // // 3. Inspect Data for Seat 6
        // // First find seat_id for Seat 6 in this coach
        // const [seats] = await db.query("SELECT * FROM seats WHERE coach_id = ? AND seat_number = '6'", [coach.coach_id]);
        // if (seats.length === 0) { console.log("Seat 6 not found in this coach."); return; }
        // const seatId = seats[0].seat_id;
        // console.log(`Seat 6 ID: ${seatId}`);

        // // 4. Check Seat Occupancy
        // const [occupancy] = await db.query("SELECT * FROM seat_occupancy WHERE seat_id = ? AND journey_date = ?", [seatId, journeyDate]);
        // console.log("Seat Occupancy Record:", occupancy);

        // if (occupancy.length > 0) {
        //     const passengerId = occupancy[0].passenger_id;
        //     console.log(`Passenger ID from Occupancy: ${passengerId}`);

        //     if (passengerId) {
        //         const [passenger] = await db.query("SELECT * FROM passengers WHERE passenger_id = ?", [passengerId]);
        //         console.log("Passenger Record:", passenger);
        //     }
        // } else {
        //     console.log("No Seat Occupancy record found! This explains why it might be 'AVAILABLE' if logic depends only on this.");
        //     // But user saw "BOOKED".
        //     // Maybe "BOOKED" logic comes from somewhere else? 
        //     // "CASE WHEN p_ticket.ticket_id IS NOT NULL THEN 'BOOKED'..."
        //     // Let's check if there are passengers directly linked to this seat?

        //     console.log("Checking passengers linked directly to seat_id...");
        //     const [directPassengers] = await db.query("SELECT * FROM passengers WHERE seat_id = ?", [seatId]);
        //     console.log("Direct Passengers:", directPassengers);
        // }

    } catch (err) {
        console.error(err);
    } finally {
        process.exit();
    }
};

run();
