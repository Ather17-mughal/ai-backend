require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();

// Middleware
app.use(cors({
  origin: "*"
}));
app.use(express.json());

// Logs (for Railway debugging)
console.log("🚀 Starting server...");
console.log("🔑 API KEY EXISTS:", !!process.env.GEMINI_API_KEY);

// Safe Gemini initialization
let genAI = null;

if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
} else {
  console.error("❌ GEMINI_API_KEY is missing!");
}

// Health check route
app.get("/", (req, res) => {
  res.json({
    status: "Server running ✅",
    apiKeyExists: !!process.env.GEMINI_API_KEY
  });
});

// AI route
app.post("/ask", async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({
        error: "Question is required"
      });
    }

    if (!genAI) {
      return res.status(500).json({
        error: "Gemini not initialized (missing API key)"
      });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash"
    });

    const result = await model.generateContent(question);
    const response = await result.response;
    const text = response.text();

    res.json({
      answer: text
    });

  } catch (error) {
    console.error("❌ ERROR in /ask:", error);

    res.status(500).json({
      error: error.message
    });
  }
});

// ✅ IMPORTANT: Railway PORT FIX
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`✅ Server listening on ${PORT}`);
});