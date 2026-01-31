import request from "supertest";
import app from "../index.js"; // ensure index.js exports app
import { jest } from "@jest/globals";   // ✅ ADD THIS

jest.setTimeout(30000); // Gemini can be slow

describe("🚆 Chatbot Intent Detection (Gemini)", () => {

  const postMessage = async (message) => {
    const res = await request(app)
      .post("/api/chatbot/message")
      .send({ message });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("intent");
    expect(res.body).toHaveProperty("reply");
    expect(typeof res.body.reply).toBe("string");

    return res.body;
  };

  // -------------------------------
  test("MISSED_TRAIN intent", async () => {
    const body = await postMessage("I missed my train, what should I do?");

    expect(body.intent).toBe("MISSED_TRAIN");
    expect(body.reply.toLowerCase()).toContain("pnr");
  });

  // -------------------------------
  test("VACANT_SEAT_REBOOK intent", async () => {
    const body = await postMessage(
      "I boarded late and my seat is gone, what happens now?"
    );

    expect(body.intent).toBe("VACANT_SEAT_REBOOK");
    expect(
      body.reply.toLowerCase().includes("tte") ||
      body.reply.toLowerCase().includes("ticket examiner")
    ).toBe(true);
  });

  // -------------------------------
  test("CHECK_AVAILABILITY intent", async () => {
    const body = await postMessage(
      "Are seats available from Delhi to Mumbai tomorrow?"
    );

    expect(body.intent).toBe("CHECK_AVAILABILITY");
    expect(body.reply.length).toBeGreaterThan(10);
  });

  // -------------------------------
  test("REFUND_STATUS intent", async () => {
    const body = await postMessage(
      "How can I get a refund for my cancelled ticket?"
    );

    expect(body.intent).toBe("REFUND_STATUS");
    expect(body.reply.toLowerCase()).toContain("refund");
  });

  // -------------------------------
  test("GENERAL_QUERY intent", async () => {
    const body = await postMessage(
      "What is the luggage limit in Indian Railways?"
    );

    expect(body.intent).toBe("GENERAL_QUERY");
    expect(body.reply.length).toBeGreaterThan(10);
  });

  // -------------------------------
  test("Graceful handling of unclear input", async () => {
    const body = await postMessage("asdfghjkl");

    expect(["GENERAL_QUERY", "UNKNOWN"]).toContain(body.intent);
    expect(body.reply.length).toBeGreaterThan(5);
  });
});
