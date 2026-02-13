import { resolveTrainId } from '../models/ticketCollectorModel.js';
import db from '../config/db.js';

async function testResolve() {
    console.log('🧪 Testing resolveTrainId...');

    try {
        const queries = ['delhi', '12345', 'rajdhani'];
        for (const q of queries) {
            console.log(`\n--- Input: "${q}" ---`);
            try {
                const id = await resolveTrainId({ trainName: q }); // We simulate passing it as trainName (string)
                console.log(`✅ Resolved ID: ${id}`);
            } catch (e) {
                console.log(`❌ Error: ${e.message}`);
            }
        }
    } catch (err) {
        console.error('Fatal:', err);
    } finally {
        process.exit();
    }
}

testResolve();
