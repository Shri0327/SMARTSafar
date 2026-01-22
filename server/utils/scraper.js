import axios from "axios";
import * as cheerio from "cheerio";


export async function scrapeTrainStatus(trainNo) {
    const url = `https://www.confirmtkt.com/train-running-status/${trainNo}`;

    const response = await axios.get(url, {
        headers: {
            "User-Agent":
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            "Accept-Language": "en-US,en;q=0.9",
        },
    });

    const $ = cheerio.load(response.data);

    const result = {
        source: "confirmtkt",
        train_no: trainNo,
        stations: [],
    };

    $(".running-status .well").each((_, well) => {
        const station = $(well).find(".rs__station-name").text().trim();
        if (!station) return;

        const cols = $(well).find(".row.rs__station-row > div");

        const day = $(cols[1]).find("span").first().text().trim();
        const date = $(cols[1]).find("span").last().text().trim();

        const arrival =
            $(cols[2]).find("span").first().text().trim() || null;

        const departure =
            $(cols[3]).find("span").first().text().trim() || null;

        const delayRaw = $(cols[4]).text().trim();

        let delayMin = 0;
        let delayText = "Right Time";
        let status = "ontime";

        if (/Delay/i.test(delayRaw)) {
            delayMin = Number(delayRaw.match(/\d+/)?.[0] || 0);
            delayText = delayRaw.replace(/\s+/g, " ");
            status = "delayed";
        }

        const isCurrent = $(well).find(".circle.blink").length > 0;

        result.stations.push({
            station,
            day,
            date,
            arrival,
            departure,
            delay_min: delayMin,
            delay_text: delayText,
            status,
            is_current: isCurrent,
        });
    });

    return result;
}
