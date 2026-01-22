import { scrapeTrainStatus } from "../utils/scraper.js";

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
