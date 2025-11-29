// server.js

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Groq from "groq-sdk";

// Load environment variables from .env
dotenv.config();

const app = express();

// Get API key from env
const groqApiKey = process.env.GROQ_API_KEY;
if (!groqApiKey) {
  console.error("❌ GROQ_API_KEY is missing in .env file");
  process.exit(1);
}

// Create Groq client
const groq = new Groq({ apiKey: groqApiKey });

// Middlewares
app.use(cors());
app.use(express.json());

// Health check route
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Main AI route
app.post("/api/chat", async (req, res) => {
  const { message, subject, mode } = req.body;

  if (!message || message.trim() === "") {
    return res.status(400).json({ error: "Message is required." });
  }

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile", // updated model
      messages: [
        {
          role: "system",
          content:
            "You are an AI Study Companion. Explain concepts clearly, step by step, for students.",
        },
        {
          role: "user",
          content: `
Subject: ${subject || "General"}
Mode: ${mode || "Normal"}
Question: ${message}
          `.trim(),
        },
      ],
      temperature: 0.4,
      max_tokens: 800,
    });

    const reply =
      completion.choices?.[0]?.message?.content ||
      "Sorry, I could not generate an answer.";

    res.json({ reply });
  } catch (err) {
    console.error("❌ Groq / server error:", err.response?.data || err.message);

    res.status(500).json({
      error:
        err.response?.data?.error?.message ||
        err.message ||
        "Something went wrong with the AI server.",
    });
  }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
