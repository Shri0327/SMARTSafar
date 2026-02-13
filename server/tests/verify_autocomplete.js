import axios from 'axios';

async function testAutocomplete() {
    const queries = ['delhi', '12', 'rajdhani', 'a'];

    for (const q of queries) {
        console.log(`\n🔍 Search for: "${q}"`);
        try {
            const res = await axios.get(`http://localhost:4000/trains/search?q=${q}`);
            console.log(`✅ Success: Found ${res.data.count} trains`);
            if (res.data.count > 0) {
                console.log('Sample:', res.data.data[0]);
            }
        } catch (err) {
            console.error('❌ Failed:', err.message);
            if (err.response) console.error('Data:', err.response.data);
        }
    }
}

testAutocomplete();
