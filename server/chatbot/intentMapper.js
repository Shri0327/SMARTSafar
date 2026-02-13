import { askGemini } from "./geminiService.js";
import { intentPrompt } from "./promptTemplate.js";

const normalizeText = (text) =>
  text
    .toLowerCase()
    .replace(/[’‘]/g, "'")   // smart → normal apostrophe
    .replace(/[^a-z0-9\s']/g, ""); // clean punctuation



const ruleBasedIntent = (message) => {
const text = normalizeText(message);

  if (
    text.includes("missed my train") ||
    text.includes("missed train") ||
    text.includes("train missed")
  ) {
    return { intent: "MISSED_TRAIN" };
  }

  if (
    text.includes("vacant") ||
    text.includes("last minute seat") ||
    text.includes("empty seat")
  ) {
    return { intent: "VACANT_SEATS" };
  }

  if (
    text.includes("seat availability") ||
    text.includes("available seats")
  ) {
    return { intent: "CHECK_AVAILABILITY" };
  }

  if (
    text.includes("refund")
  ) {
    return { intent: "REFUND_STATUS" };
  }

  return null;
};

export const getIntentFromMessage = async (message) => {
  // ✅ 1️⃣ RULE-BASED FIRST (FAST + RELIABLE)
  const ruleIntent = ruleBasedIntent(message);
  if (ruleIntent) {
    return ruleIntent;
  }

  // 🤖 2️⃣ FALLBACK TO GEMINI
  const rawResponse = await askGemini(intentPrompt(message));

  try {
    const parsed = JSON.parse(rawResponse);
    return {
      ...parsed,
      intent: parsed.intent?.toUpperCase() || "UNKNOWN"
    };
  } catch {
    return { intent: "UNKNOWN" };
  }
};
