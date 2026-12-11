require("dotenv").config();
const express = require("express");
const multer = require("multer");
const rateLimit = require("express-rate-limit");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json({ limit: "1mb" }));

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 12,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many requests. Please wait a minute and try again." }
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      return cb(new Error("Please upload a JPG, PNG, or WEBP image."));
    }
    cb(null, true);
  }
});

function extractText(data) {
  return (data.candidates?.[0]?.content?.parts || [])
    .map(part => part.text || "")
    .join("")
    .trim();
}

async function callGemini(parts) {
  if (!API_KEY) {
    const error = new Error("API key is not configured. Add GEMINI_API_KEY to your .env file.");
    error.status = 503;
    throw error;
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": API_KEY },
    body: JSON.stringify({
      contents: [{ role: "user", parts }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 1100 }
    })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data.error?.message || `AI provider returned HTTP ${response.status}`;
    const error = new Error(message);
    error.status = response.status === 429 ? 429 : 502;
    throw error;
  }
  const text = extractText(data);
  if (!text) {
    const error = new Error("The AI service returned an empty response. Please try another clear image.");
    error.status = 502;
    throw error;
  }
  return text;
}

function parseJson(text) {
  const cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("AI response was not in the expected format.");
  return JSON.parse(cleaned.slice(start, end + 1));
}

app.post("/api/analyze", apiLimiter, upload.single("leafImage"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Please select a plant-leaf image first." });
    const prompt = `You are an educational plant health screening assistant. Examine the attached image.
Return ONLY valid JSON with these keys:
{
 "plant": "plant name or Unknown",
 "disease": "possible disease name, Healthy-looking leaf, or Unable to identify",
 "confidence": "Low, Medium, or High",
 "confidenceNote": "short reason or uncertainty note",
 "symptoms": ["visible symptom 1", "visible symptom 2"],
 "description": "plain-language explanation",
 "prevention": ["general prevention step 1", "general prevention step 2"],
 "nextSteps": ["safe general next step"],
 "isUncertain": true
}
Set isUncertain true if the image is unclear, the plant is unsupported, or the disease cannot be identified reliably. Do not invent certainty or claim a guaranteed diagnosis. Describe only visible evidence. Give general prevention guidance, not pesticide dosages or definitive chemical treatment. If the image is not a plant leaf, say so clearly and set isUncertain true.`;
    const text = await callGemini([
      { text: prompt },
      { inline_data: { mime_type: req.file.mimetype, data: req.file.buffer.toString("base64") } }
    ]);
    let result;
    try { result = parseJson(text); }
    catch { result = { plant: "Not confirmed", disease: "Unable to identify reliably", confidence: "Low", confidenceNote: text.slice(0, 500), symptoms: [], description: text, prevention: [], nextSteps: ["Try a clear, well-lit close-up image."], isUncertain: true }; }
    res.json({ result, model: MODEL, createdAt: new Date().toISOString() });
  } catch (error) {
    console.error("Analysis error:", error.message);
    res.status(error.status || 500).json({ error: error.message || "Analysis failed. Please try again." });
  }
});

app.post("/api/ask", apiLimiter, async (req, res) => {
  try {
    const question = String(req.body?.question || "").trim();
    if (!question || question.length > 500) return res.status(400).json({ error: "Enter a question of up to 500 characters." });
    const text = await callGemini([{ text: `Answer this plant-care question in simple language. Be cautious, provide general educational guidance only, and recommend a local agricultural expert for serious crop damage. Do not invent a diagnosis or pesticide dosage.\nQuestion: ${question}` }]);
    res.json({ answer: text });
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message || "Could not answer right now." });
  }
});

app.get("/api/health", (req, res) => res.json({ status: "ok", apiConfigured: Boolean(API_KEY) }));

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ error: "Image is too large. Maximum size is 8 MB." });
  }
  res.status(400).json({ error: err.message || "Invalid request." });
});

app.listen(PORT, () => console.log(`Smart Leaf AI running at http://localhost:${PORT}`));
