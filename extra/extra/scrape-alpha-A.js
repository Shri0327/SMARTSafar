const axios = require("axios");
const cheerio = require("cheerio");
const fs = require("fs");

const URL =
  "https://www.prokerala.com/travel/indian-railway/trains/#alpha-A";

async function scrapeAlphaATrains() {
  const { data: html } = await axios.get(URL, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    },
  });

  const $ = cheerio.load(html);
  const trains = [];

  const table = $("#alpha-A table");

  table.find("tbody tr").each((_, row) => {
    const cols = $(row).find("td");

    // ensure enough columns
    if (cols.length < 5) return;

    const train = {
      name: $(cols[1]).text().trim(),
      type: $(cols[2]).text().trim(),
      from: $(cols[3]).text().trim(),
      to: $(cols[4]).text().trim(),
    };

    if (train.name) {
      trains.push(train);
    }
  });

  fs.writeFileSync(
    "alpha-A-trains.json",
    JSON.stringify(trains, null, 2),
    "utf-8"
  );

  console.log(`✅ Saved ${trains.length} trains`);
}

scrapeAlphaATrains().catch((err) => {
  console.error("❌ Scraping failed:", err.message);
});
