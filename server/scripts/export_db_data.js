import db from "../config/db.js";
import fs from "fs";
import path from "path";

const OUTPUT_FILE = "smartsafar_data_dump.sql";

const TABLES = [
    "users",
    "tc",
    "stations",
    "trains",
    "train_routes",
    "train_schedule",
    "fare_rules",
    "coaches",
    "seats",
    "tc_assignments",
    "tickets",
    "passengers",
    "seat_assignments",
    "seat_occupancy"
];

const exportData = async () => {
    try {
        console.log("🚀 Starting Data Export...");
        let sql = `/* SMARTSAFAR DATA DUMP */\nSET FOREIGN_KEY_CHECKS = 0;\n\n`;

        for (const table of TABLES) {
            console.log(`Exporting ${table}...`);
            const [rows] = await db.query(`SELECT * FROM ${table}`);

            if (rows.length > 0) {
                sql += `-- Data for table ${table} --\n`;
                sql += `TRUNCATE TABLE ${table};\n`;

                // Batch inserts in chunks of 1000 to avoid packet size issues
                const CHUNK_SIZE = 1000;
                for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
                    const chunk = rows.slice(i, i + CHUNK_SIZE);

                    const keys = Object.keys(chunk[0]);
                    const cols = keys.map(k => `\`${k}\``).join(", ");

                    const values = chunk.map(row => {
                        return "(" + keys.map(k => {
                            const val = row[k];
                            if (val === null) return "NULL";
                            if (typeof val === 'number') return val;
                            if (val instanceof Date) return `'${val.toISOString().slice(0, 19).replace('T', ' ')}'`; // Simple MySQL format
                            // Escape single quotes
                            return `'${String(val).replace(/'/g, "\\'")}'`;
                        }).join(", ") + ")";
                    }).join(",\n");

                    sql += `INSERT INTO ${table} (${cols}) VALUES\n${values};\n\n`;
                }
            } else {
                sql += `-- No data for table ${table} --\n\n`;
            }
        }

        sql += `SET FOREIGN_KEY_CHECKS = 1;\n`;

        fs.writeFileSync(OUTPUT_FILE, sql);
        console.log(`✅ Data exported to ${OUTPUT_FILE}`);
        console.log(`   (Size: ${(fs.statSync(OUTPUT_FILE).size / 1024 / 1024).toFixed(2)} MB)`);

    } catch (err) {
        console.error("❌ Export Failed:", err);
    } finally {
        process.exit();
    }
};

exportData();
