import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    waitForConnections: true,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
    queueLimit: 0,

    charset: "utf8mb4",
    dateStrings: true // Fixes timezone shift (returns '2026-02-01' instead of Date obj)
});

// 🔥 VERIFY CONNECTION ON STARTUP (FAIL FAST)
try {
    const connection = await db.getConnection();
    console.log("✅ MySQL connected successfully");
    connection.release();
} catch (err) {
    console.error("❌ MySQL connection failed:", err.message);
    process.exit(1);
}

export default db;
