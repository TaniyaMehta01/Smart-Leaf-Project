# Smart Leaf AI — Plant Disease Detection and Advisory System

A responsive B.Tech minor-project prototype based on the supplied synopsis. It uses HTML, CSS and browser JavaScript for the interface, a small Node.js/Express backend to protect the API key, and an external Gemini vision API for image analysis. It does **not** train its own ML model.

## Features
- JPG/PNG/WEBP image upload, drag-and-drop, preview and mobile camera capture via the file picker
- AI-generated possible plant/disease identification, visible symptoms and general prevention guidance
- Explicit uncertainty warnings; not a guaranteed agricultural diagnosis
- English/Hindi interface labels
- Local scan history (browser Local Storage)
- Printable result report
- Plant-care Q&A panel
- Server-side API key, file-size/type validation and basic rate limiting

## Requirements
- Node.js 18 or later (uses built-in `fetch`)
- Internet connection
- A Gemini API key from Google AI Studio, with API access enabled

## Run locally (Windows / VS Code)
1. Extract the ZIP and open the `smart-leaf-ai` folder in VS Code.
2. Open Terminal → New Terminal.
3. Run:
   ```bash
   npm install
   ```
4. Copy `.env.example` to a new file named `.env`.
5. Open `.env` and replace `your_gemini_api_key_here` with your real key. Keep `.env` private.
6. If the default model is unavailable for your account, set `GEMINI_MODEL` in `.env` to a vision-capable model currently listed for your Gemini API project.
7. Start:
   ```bash
   npm start
   ```
8. Open **http://localhost:3000** in your browser.

Do not open `index.html` directly or use Live Server for the API features. Run the Node server and use the localhost URL above.

## Deploy to Vercel
This project is a conventional Express server and is easiest to run on a Node host that supports a persistent Express process (for example Render, Railway, or a VPS). Vercel uses serverless functions, so this starter is not yet configured as a Vercel serverless project. If deploying to Vercel, the Express routes must be adapted into Vercel Functions and the static directory/build configuration updated.

## Security
- Never commit `.env` or paste the API key into frontend JavaScript.
- Add `GEMINI_API_KEY` and `GEMINI_MODEL` as server environment variables on your hosting provider.
- Restrict/rotate the API key in Google AI Studio where supported.
- This demo keeps history only in the current browser. Clearing browser storage removes it.
- Uploaded images are processed in memory and forwarded to the configured AI provider; the server does not write them to disk.

## Testing checklist
- Upload a clear JPG, PNG and WEBP leaf image.
- Try an unsupported file and an image larger than 8 MB.
- Try a blurry image and a non-plant image; check uncertainty handling.
- Test missing/invalid API key, provider quota/rate limit and network failure.
- Test mobile and desktop layouts.
- Confirm `.env` is not present in GitHub.

## Project structure
```text
smart-leaf-ai/
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── .env.example
├── .gitignore
├── package.json
├── server.js
└── README.md
```

## Academic note
The AI output is an estimate based on a photograph. Confirm serious crop or plant-health problems with a qualified agricultural expert or local agricultural extension service. This is an educational screening tool, not a substitute for professional diagnosis.
