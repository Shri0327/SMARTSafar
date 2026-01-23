const BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

export async function fetchTrainStatus(trainNo) {
    const res = await fetch(`${BASE_URL}/api/scrape/train/${trainNo}`);

    if (!res.ok) {
        throw new Error("Failed to fetch train status");
    }

    return res.json();
}
