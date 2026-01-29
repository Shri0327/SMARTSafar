import dotenv from "dotenv";
dotenv.config();

const GEMINI_MODEL = "gemini-2.5-flash"; // ✅ STABLE
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1/models/${GEMINI_MODEL}:generateContent`;

export const askGemini = async (prompt) => {
  const res = await fetch(
    `${GEMINI_URL}?key=${process.env.GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }],
          },
        ],
      }),
    }
  );

  const data = await res.json();
  console.log("Gemini RAW:", JSON.stringify(data, null, 2));

  if (data.candidates?.length) {
    return data.candidates[0].content.parts
      .map(p => p.text)
      .join("")
      .trim();
  }

  throw new Error("Gemini returned empty response");
};
