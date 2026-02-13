import db from "../config/db.js";

const run = async () => {
    try {
        console.log("--- PASSENGER ROW DUMP ---");
        const [passengers] = await db.query("SELECT * FROM passengers LIMIT 1");
        console.log(passengers[0] ? Object.keys(passengers[0]) : "Empty table");
        if (passengers[0]) console.log(passengers[0]);

    } catch (err) {
        console.error(err);
    } finally {
        process.exit();
    }
};

run();
