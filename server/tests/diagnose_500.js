import axios from 'axios';

async function diagnose() {
    console.log('🩺 diagnosing 500 error...');

    // 1. Login
    try {
        const login = await axios.post('http://localhost:4000/ticket-collectors/login', {
            employeeCode: 'EMP001', password: 'tc1'
        });
        const token = login.data.token;
        console.log('✅ Login OK');

        // 2. Test Partial Search (delhi)
        console.log('\n--- Testing "delhi" ---');
        try {
            const res = await axios.get('http://localhost:4000/ticket-collectors/coaches', {
                params: { trainQuery: 'delhi', journeyDate: '2026-01-25' },
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('✅ Success:', res.data.length, 'coaches');
        } catch (e) {
            console.log('❌ Failed:', e.response?.status, e.response?.data);
        }

    } catch (err) {
        console.error('Fatal:', err.message);
    }
}

diagnose();
