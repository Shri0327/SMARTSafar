import axios from 'axios';

async function testLogin() {
    const url = 'http://localhost:4000/ticket-collectors/login';
    const credentials = {
        employeeCode: 'EMP001',
        password: 'tc1'
    };

    try {
        console.log(`Attempting login with: ${JSON.stringify(credentials)}`);
        const response = await axios.post(url, credentials);

        console.log('\n✅ Login Successful!');
        console.log('Status:', response.status);
        console.log('Token received:', response.data.token ? 'Yes (JWT Present)' : 'No');
        console.log('User:', response.data.tc);

    } catch (error) {
        console.error('\n❌ Login Failed');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else {
            console.error('Error:', error.message);
        }
    }
}

testLogin();
