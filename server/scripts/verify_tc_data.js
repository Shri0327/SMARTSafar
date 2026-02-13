import db from "../config/db.js";

const verify = async () => {
    try {
        const empCode = 'emp001';
        console.log(`Checking DB for ${empCode}...`);

        const [tcs] = await db.query("SELECT * FROM tc WHERE employee_code = ?", [empCode]);
        if (tcs.length === 0) {
            console.log("❌ TC not found!");
            return;
        }
        const tc = tcs[0];
        console.log(`✅ TC Found: ID=${tc.tc_id}, Name=${tc.name}`);

        const [rows] = await db.query("SELECT * FROM tc_assignments WHERE tc_id = ?", [tc.tc_id]);
        console.log(`Found ${rows.length} assignments.`);
        rows.forEach(r => console.log(`  - Train ID: ${r.train_id}, Date: ${r.journey_date}`));

    } catch (err) {
        console.error(err);
    } finally {
        process.exit();
    }
};

verify();
