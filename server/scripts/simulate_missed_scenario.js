
import db from "../config/db.js";

const simulateMissed = async () => {
    try {
        console.log("🚀 Simulating Missed Train Scenario...");

        // 1. Config
        const TRAIN_NUMBER = "12951";
        const COACH_CODE = "S1";
        const JOURNEY_DATE = "2026-02-02"; // As requested
        const USER_ID = 1; // Default user

        // 2. Resolve Train IDs
        const [trains] = await db.query("SELECT train_id FROM trains WHERE train_number = ?", [TRAIN_NUMBER]);
        if (!trains.length) throw new Error("Train not found");
        const trainId = trains[0].train_id;

        const [coaches] = await db.query("SELECT coach_id FROM coaches WHERE train_id = ? AND coach_number = ?", [trainId, COACH_CODE]);
        if (!coaches.length) throw new Error("Coach S1 not found");
        const coachId = coaches[0].coach_id;

        // 3. Find 4 Available Seats in S1
        // (Simplification: Just pick seats 40-44 to avoid collision with H1 logic)
        const seatNumbers = [40, 41, 42, 43];
        const [seats] = await db.query("SELECT seat_id, seat_number FROM seats WHERE coach_id = ? AND seat_number IN (?)", [coachId, seatNumbers]);

        if (seats.length < 4) throw new Error("Not enough seats found in S1 (check if seats exist)");

        console.log(`✅ Found ${seats.length} seats:`, seats.map(s => s.seat_number));

        // 4. Create 4 SEPARATE Tickets (so we have 4 entries) OR 1 Ticket with 4 Passengers?
        // "make 4 entries" -> likely 4 separate events or passengers.
        // Usually creating 1 PNR with 4 passengers is standard for a group.
        // Let's create 1 PNR with 4 passengers to be realistic.

        const pnr = "PNR" + Date.now();

        // Ticket: Status CANCELLED (since missed = cancelled in this logic)
        const [tRes] = await db.query(
            "INSERT INTO tickets (pnr, user_id, train_id, journey_date, status, booking_time) VALUES (?, ?, ?, ?, 'CANCELLED', NOW())",
            [pnr, USER_ID, trainId, JOURNEY_DATE]
        );
        const ticketId = tRes.insertId;

        console.log(`🎫 Created Ticket: ${pnr} (ID: ${ticketId})`);

        // 5. Add Passengers and Occupancy
        let totalAmount = 0;
        const passengerIds = [];

        for (let i = 0; i < 4; i++) {
            const seat = seats[i];
            const name = `Simulated Pax ${i + 1}`;

            // Passenger
            const [pRes] = await db.query(
                "INSERT INTO passengers (ticket_id, name, age, gender) VALUES (?, ?, 25, 'M')",
                [ticketId, name]
            );
            const pid = pRes.insertId;
            passengerIds.push(pid);

            // Seat Occupancy: MISSED_REPORTED
            // We need from/to station. From DB for this train.
            const [route] = await db.query("SELECT MIN(station_id) as f, MAX(station_id) as t FROM train_routes WHERE train_id = ?", [trainId]);
            const fromId = route[0].f;
            const toId = route[0].t;

            await db.query(
                "INSERT INTO seat_occupancy (seat_id, passenger_id, journey_date, status, from_station_id, to_station_id) VALUES (?, ?, ?, 'MISSED_REPORTED', ?, ?)",
                [seat.seat_id, pid, JOURNEY_DATE, fromId, toId]
            );

            // Assignments
            await db.query(
                "INSERT INTO seat_assignments (passenger_id, seat_id) VALUES (?, ?)",
                [pid, seat.seat_id]
            );

            // Calculate Fare (Roughly)
            totalAmount += 800; // Approx fare for S1
        }

        // 6. Payment
        await db.query(
            "INSERT INTO payments (ticket_id, amount, status, transaction_ref, paid_at) VALUES (?, ?, 'SUCCESS', ?, NOW())",
            [ticketId, totalAmount, `PAY_${pnr}`]
        );

        // 7. Refund (50% for Missed)
        const refundAmount = totalAmount * 0.5;
        const perPaxRefund = refundAmount / 4;

        for (const pid of passengerIds) {
            await db.query(
                "INSERT INTO refunds (passenger_id, amount, refund_type, status) VALUES (?, ?, 'MISSED_TRAIN', 'INITIATED')",
                [pid, perPaxRefund]
            );
        }

        console.log(`✅ Simulation Complete! Ticket ${pnr} marked as MISSED/CANCELLED.`);
        console.log(`   - 4 Passengers in Coach S1`);
        console.log(`   - Status: MISSED_REPORTED`);
        console.log(`   - 50% Refund Initiated`);

    } catch (e) {
        console.error("❌ Error:", e.message);
    } finally {
        await db.end();
        process.exit();
    }
};

simulateMissed();
