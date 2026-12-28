# Rakesh AI — Ready-to-Deploy Vercel Chatbot

## Files Inside
- `index.html` — Rakesh AI chat frontend (calls `/api/chat`, no API key exposed)
- `api/chat.js` — Vercel serverless backend function that securely calls Gemini API
- `package.json` — Tells Vercel to run ES modules (`import/export`)

## Deploy Steps (5 Minutes)
1. Get a free Gemini API key from Google AI Studio: https://aistudio.google.com/app/apikey
2. Create a new GitHub repository and upload all files inside this folder (`index.html`, `package.json`, `api/chat.js`).
3. Log in to https://vercel.com → **Add New Project** → import your GitHub repository.
4. Before clicking Deploy, open **Environment Variables**:
   - Key: `GEMINI_API_KEY`
   - Value: paste your `AIza...` key
5. Click **Deploy** — you will get a live public link (`https://your-app.vercel.app`) anyone can use!.
