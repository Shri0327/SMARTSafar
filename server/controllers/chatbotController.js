import { askGemini } from "../chatbot/geminiService.js";
import { chatbotPrompt } from "../chatbot/promptTemplate.js";

const cleanGeminiJSON = (text) => {
  return text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
};

export const handleChatMessage = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ reply: "Message is required." });
    }

    const raw = await askGemini(chatbotPrompt(message));

    let parsed;
    try {
      const cleaned = cleanGeminiJSON(raw);
      parsed = JSON.parse(cleaned);
    } catch (err) {
      console.error("JSON parse error:", raw);
      return res.json({
        intent: "UNKNOWN",
        reply: "Sorry, I couldn't understand that. Please try again."
      });
    }

    return res.json({
      intent: parsed.intent || "UNKNOWN",
      reply: parsed.reply || "Sorry, something went wrong."
    });

  } catch (error) {
    console.error("Chatbot error:", error);
    res.status(500).json({
      intent: "ERROR",
      reply: "Something went wrong. Please try again later."
    });
  }
};
