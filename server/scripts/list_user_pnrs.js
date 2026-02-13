import db from "../config/db.js";

async function listPNRs() {
    try {
        const [users] = await db.query("SELECT user_id FROM users WHERE email = 's@gmail.com'");
        if (!users.length) {
            console.log("User s@gmail.com not found.");
            process.exit();
        }
        const userId = users[0].user_id;

        const [tickets] = await db.query(
            `SELECT t.pnr, t.journey_date, tr.train_name, t.status
             FROM tickets t
             JOIN trains tr ON tr.train_id = t.train_id
             WHERE t.user_id = ?
             ORDER BY t.ticket_id DESC
             LIMIT 10`,
            [userId]
        );

        console.log("\n### Available PNRs for s@gmail.com ###");
        tickets.forEach(t => {
            const date = new Date(t.journey_date).toLocaleDateString();
            console.log(`- ${t.pnr} | ${t.train_name} | ${date} | ${t.status}`);
        });
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

listPNRs();
