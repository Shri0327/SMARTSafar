import axios from 'axios';

const BASE_URL = 'http://localhost:4000';
// Authentic credentials
const TC_CREDS = { employeeCode: 'EMP001', password: 'tc1' };

async function simulateFlow() {
    console.log('🚀 Starting TC Flow Simulation...\n');

    try {
        // 1. LOGIN
        console.log('1️⃣  Logging in...');
        const loginRes = await axios.post(`${BASE_URL}/ticket-collectors/login`, TC_CREDS);
        const token = loginRes.data.token;
        const headers = { Authorization: `Bearer ${token}` };
        console.log('   ✅ Logged in as:', loginRes.data.tc.name);

        // 2. AUTOCOMPLETE TRAIN
        console.log('\n2️⃣  Searching for "delhi"...');
        const searchRes = await axios.get(`${BASE_URL}/trains/search?q=delhi`);
        const trains = searchRes.data.data;
        if (!trains || trains.length === 0) throw new Error('No trains found');

        const selectedTrain = trains[0];
        console.log(`   ✅ Found Train: ${selectedTrain.train_name} (${selectedTrain.train_number})`);

        // 3. FETCH COACHES
        console.log(`\n3️⃣  Fetching coaches for ${selectedTrain.train_number}...`);
        const journeyDate = '2026-02-01'; // Future date
        const coachRes = await axios.get(`${BASE_URL}/ticket-collectors/coaches`, {
            params: { trainQuery: selectedTrain.train_number, journeyDate },
            headers
        });

        const coaches = coachRes.data;
        if (!coaches || coaches.length === 0) throw new Error('No coaches found');
        console.log(`   ✅ Found ${coaches.length} coaches.`);

        const selectedCoach = coaches[0];
        console.log(`   👉 Selecting Coach: ${selectedCoach.coach_number} (ID: ${selectedCoach.coach_id})`);

        // 4. FETCH SEATS
        console.log(`\n4️⃣  Fetching seats for Coach ${selectedCoach.coach_number}...`);
        const seatRes = await axios.get(`${BASE_URL}/ticket-collectors/coaches/${selectedCoach.coach_id}/seats`, {
            params: { journeyDate },
            headers
        });

        const seats = seatRes.data;
        console.log(`   ✅ Loaded ${seats.length} seats.`);
        if (seats.length > 0) {
            console.log('   Sample Seat:', seats[0]);
        }

        console.log('\n🎉 SIMULATION COMPLETE: All APIs functional.');

    } catch (err) {
        console.error('\n❌ SIMULATION FAILED');
        if (err.response) {
            console.error(`   Status: ${err.response.status}`);
            console.error(`   Data:`, err.response.data);
        } else {
            console.error(`   Error: ${err.message}`);
        }
    }
}

simulateFlow();
