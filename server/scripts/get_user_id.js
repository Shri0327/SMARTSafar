
import db from "../config/db.js";

const getUser = async () => {
    try {
        const [rows] = await db.query("SELECT user_id, email, name FROM users WHERE email = 's@gmail.com'");
        if (rows.length) {
            console.log("✅ User Found:", rows[0]);
        } else {
            console.log("❌ User s@gmail.com NOT found.");
        }
    } catch (e) {
        console.error("Error:", e.message);
    } finally {
        await db.end();
        process.exit();
    }
};

getUser();
