import axios from 'axios';

const AUTH_HEADER = { Authorization: 'Bearer invalid_token' }; // Will login first

async function debug() {
    console.log('🐞 Debugging Coach Fetch Failure...');

    try {
        // 1. Get Token
        const loginRes = await axios.post('http://localhost:4000/ticket-collectors/login', {
            employeeCode: 'EMP001',
            password: 'tc1'
        });
        const token = loginRes.data.token;
        const headers = { Authorization: `Bearer ${token}` };

        // 2. Try Exact Match (Should work)
        console.log('\n--- Test 1: Valid Train Number ---');
        try {
            const res1 = await axios.get('http://localhost:4000/ticket-collectors/coaches', {
                params: { trainQuery: '12345', journeyDate: '2026-02-01' },
                headers
            });
            console.log('✅ Success (12345):', res1.data.length, 'coaches');
        } catch (e) {
            console.log('❌ Failed (12345):', e.response?.data || e.message);
        }

        // 3. Try Partial/Invalid Name (Likely Failure Point)
        console.log('\n--- Test 2: Partial Name "delhi" ---');
        try {
            const res2 = await axios.get('http://localhost:4000/ticket-collectors/coaches', {
                params: { trainQuery: 'delhi', journeyDate: '2026-02-01' },
                headers
            });
            console.log('✅ Success (delhi):', res2.data.length, 'coaches');
        } catch (e) {
            console.log('❌ Failed (delhi):', e.response?.data || e.message);
        }

    } catch (err) {
        console.error('Core Logic Failed:', err.message);
    }
}

debug();
