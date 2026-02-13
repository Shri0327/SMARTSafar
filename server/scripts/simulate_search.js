import dotenv from "dotenv";
dotenv.config({ path: "./server/.env" }); // Adjust path as we run from root usually, but let's be safe
import db from "../config/db.js";
import TrainModel from "../models/trainModel.js";

const trainModel = new TrainModel();

const runSimulation = async () => {
    console.log("🚂 Starting Search Simulation...");

    // Test Case 1: Exact Match (Should work based on seed data)
    const from = "Mumbai CSMT";
    const to = "Panvel";
    const date = "2026-02-01";

    console.log(`\n🔎 Test 1: Searching for '${from}' to '${to}' on '${date}'...`);
    try {
        const results = await trainModel.searchTrains(from, to, date);
        console.log(`✅ Found ${results.length} trains:`);
        results.forEach(t => console.log(`   - ${t.train_name} (${t.train_number}) | Dep: ${t.departure_time} | Arr: ${t.arrival_time}`));
    } catch (err) {
        console.error("❌ Test 1 Failed:", err.message);
    }

    // Test Case 2: Check Database Content directly
    console.log(`\n🔎 Test 2: Checking Raw Database Content...`);
    try {
        const [stations] = await db.query("SELECT station_name FROM stations WHERE station_name LIKE '%Mumbai%'");
        console.log("   Stations found in DB matching 'Mumbai':", stations.map(s => s.station_name));

        const [schedules] = await db.query("SELECT COUNT(*) as count FROM train_schedule");
        console.log("   Total rows in train_schedule:", schedules[0].count);

        const [dates] = await db.query("SELECT DISTINCT journey_date FROM train_schedule LIMIT 5");
        console.log("   Available dates in schedule:", dates.map(d => d.journey_date));

    } catch (err) {
        console.error("❌ Test 2 Failed:", err);
    }

    process.exit();
};

runSimulation();
