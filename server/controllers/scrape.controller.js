import { scrapeTrainStatus } from "../utils/scraper.js";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const getTrainStatus = async (req, res) => {
    try {
        const { trainNo } = req.params;

        if (!trainNo) {
            return res.status(400).json({ error: "trainNo is required" });
        }

        const data = await scrapeTrainStatus(trainNo);
        res.json(data);
    } catch (err) {
        console.error("Scrape error:", err.message);
        res.status(500).json({ error: "Failed to fetch train status" });
    }
};

export const getTrainList = async (req, res) => {
    try {
        const filePath = path.join(__dirname, "../data/train_details.json");
        const data = await fs.readFile(filePath, "utf-8");
        const trains = JSON.parse(data);
        res.json(trains);
    } catch (err) {
        console.error("Error fetching train list:", err);
        res.status(500).json({ error: "Failed to fetch train list" });
    }
};
