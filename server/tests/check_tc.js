import db from "../config/db.js";

async function checkTC() {
    try {
        const [rows] = await db.query("SELECT * FROM tc");
        console.log("TC Users:", rows);
    } catch (err) {
        console.error(err);
    } finally {
        process.exit();
    }
}

checkTC();
