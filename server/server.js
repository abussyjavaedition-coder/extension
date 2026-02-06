import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

console.log("ENV LOADED. PORT =", process.env.PORT, "KEY EXISTS =", !!process.env.OPENAI_API_KEY);

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));
console.log(process.env.OPENAI_API_KEY)

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const port = process.env.PORT || 3000;

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.post("/analyze", async (req, res) => {
  try {
    const text = (req.body?.text || "").slice(0, 12000);

    if (!text.trim()) {
      return res.status(400).json({ error: "Ingen text mottogs" });
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "Analysera sidan kort och tydligt." },
        { role: "user", content: text }
      ],
      temperature: 0.2,
      max_tokens: 300
    });

    res.json({ analysis: completion.choices[0].message.content });
  } catch (e) {
    console.error("AI ERROR:", e);
    res.status(500).json({ error: e.message || "AI-anrop misslyckades" });
  }
});

console.log("ABOUT TO LISTEN");

app.listen(port, () => {
  console.log("Server running on http://localhost:" + port);
});
