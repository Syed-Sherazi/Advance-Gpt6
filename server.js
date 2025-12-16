import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import path from "path";
import { fileURLToPath } from "url";

// Load env
dotenv.config();
console.log("OPENAI_API_KEY:", process.env.OPENAI_API_KEY ? "Loaded ✅" : "Not Loaded ❌");

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Test key endpoint
app.get("/api/test-key", (req, res) => {
  if (!process.env.OPENAI_API_KEY) return res.status(500).send("API key not loaded ❌");
  res.send("API key loaded ✅");
});

// Chat endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || message.trim() === "")
      return res.status(400).json({ error: "Message required" });

    const { text } = await generateText({
      model: openai("gpt-5-nano"),
      messages: [
        { role: "system", content: "You are a friendly AI assistant." },
        { role: "user", content: message }
      ],
      temperature: 0.7,
      maxTokens: 500
    });

    res.json({ success: true, response: text });
  } catch (error) {
    console.error("Chat error:", error);
    res.status(500).json({ error: "Server error", details: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running: http://localhost:${PORT}`);
});
