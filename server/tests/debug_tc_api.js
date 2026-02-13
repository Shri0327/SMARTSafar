import axios from 'axios';

const BASE_URL = 'http://localhost:4000';
const TC_CREDS = { employeeCode: 'emp001', password: 'tc' }; // User said password is 'tc', script used 'password'.

// My assign script created with password "password" if creating new.
// But check_tc logic?
// User said: "using password tc"
// If my script created it, it set password to "password".
// If it existed, it kept existing password.
// The user says they CAN login. So creds are fine. 
// I will try 'tc' first.
// Wait, my verify script said "TC Found: ID=1". 
// assign_tc_trains.js: if (tcs.length===0) insert ... password "password".
// If it existed, it used it.

async function debugApi() {
    try {
        console.log('1. Logging in with emp001/tc...');
        let token;
        try {
            let res = await axios.post(`${BASE_URL}/ticket-collectors/login`, { ...TC_CREDS, password: 'tc' });
            token = res.data.token;
        } catch (e) {
            console.log('   Login with "tc" failed. Trying "password"...');
            let res = await axios.post(`${BASE_URL}/ticket-collectors/login`, { ...TC_CREDS, password: 'password' });
            token = res.data.token;
        }

        console.log('   ✅ Logged in. Token obtained.');
        console.log('2. Fetching Assignments...');

        const res = await axios.get(`${BASE_URL}/ticket-collectors/assignments`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('   ✅ API Response Status:', res.status);
        console.log('   ✅ Assignments Found:', res.data.length);
        console.log('   ✅ Data:', JSON.stringify(res.data, null, 2));

    } catch (err) {
        console.error('❌ Error:', err.message);
        if (err.response) console.error('   Response:', err.response.data);
    }
}

debugApi();
