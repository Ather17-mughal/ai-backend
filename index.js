require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();

app.use(cors({ origin: "*" }));
app.use(express.json());

console.log("Server starting...");
console.log("API KEY:", !!process.env.GEMINI_API_KEY);

// safe init
const genAI = process.env.GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

app.get("/", (req, res) => {
  res.json({
    status: "Server running",
    apiKeyExists: !!process.env.GEMINI_API_KEY
  });
});

app.post("/ask", async (req, res) => {
  try {
    if (!genAI) {
      return res.status(500).json({ error: "Missing API key" });
    }

    const { question } = req.body;

    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash"
    });

    const result = await model.generateContent(question);
    const text = result.response.text();

    res.json({ answer: text });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// 🔥 CRITICAL RAILWAY FIX
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("Listening on", PORT);
});