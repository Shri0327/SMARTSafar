import db from "../config/db.js";

async function checkTC() {
    try {
        const [rows] = await db.query("SELECT * FROM tc LIMIT 1");
        console.log(JSON.stringify(rows[0], null, 2));
    } catch (err) {
        console.error(err);
    } finally {
        process.exit();
    }
}

checkTC();
