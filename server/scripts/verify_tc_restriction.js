import axios from 'axios';

const BASE_URL = 'http://localhost:4000';
const TC_CREDS = { employeeCode: 'EMP001', password: 'tc' };

async function verifyRestriction() {
    console.log('🚀 Verifying TC Restrictions...\n');

    try {
        // 1. LOGIN
        const loginRes = await axios.post(`${BASE_URL}/ticket-collectors/login`, TC_CREDS);
        const token = loginRes.data.token;
        const headers = { Authorization: `Bearer ${token}` };
        console.log('✅ Logged in as:', loginRes.data.tc.name);

        // 2. CHECK SEARCH
        // Assumes EMP001 is assigned to 12951 but NOT to 12002 (needs DB setup verification)
        // Adjust these numbers based on actual DB data you expect.
        console.log('\n🔍 Testing Restricted Search...');

        const searchRes = await axios.get(`${BASE_URL}/ticket-collectors/search?q=12`, { headers });
        console.log(`   Search Results: ${searchRes.data.length} trains found.`);
        searchRes.data.forEach(t => console.log(`   - ${t.train_number} ${t.train_name}`));

        // 3. CHECK ASSIGNMENTS
        console.log('\n📋 Fetching Assignments...');
        const assignRes = await axios.get(`${BASE_URL}/ticket-collectors/assignments`, { headers });
        console.log(`   Assigned Trains: ${assignRes.data.length}`);
        assignRes.data.forEach(t => console.log(`   - ${t.train_number} (${t.journey_date})`));

    } catch (err) {
        console.error('❌ Verification Failed');
        if (err.response) {
            console.error('Status:', err.response.status);
            console.error('Data:', err.response.data);
        } else {
            console.error('Error:', err.message);
        }
    }
}

verifyRestriction();
