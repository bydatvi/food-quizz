# Flavors of the World Quiz

React + Vite + Tailwind + Firebase Realtime Database. Students play at `/`, you project `/host` (or `/results`).

## Test solo first (no Firebase)
```bash
npm install && npm run dev
```
With no keys set, the app runs in **Demo mode** (localStorage). Open `/` in one tab to play and `/host` in another tab of the same browser to watch results.

## Deploy in 5 steps
1. **Create Firebase project:** console.firebase.google.com → Add project → Build → **Realtime Database** → Create database (test mode).
2. **Set rules** (Realtime Database → Rules), then Publish:
   ```json
   { "rules": { "results": { ".read": true, ".write": true } } }
   ```
3. **Get keys:** Project settings → Your apps → Web (`</>`) → copy the config. Copy `.env.example` to `.env` and paste: apiKey, authDomain, databaseURL, projectId, appId. Optionally change `VITE_HOST_PIN`.
4. **Push to GitHub**, then on vercel.com → Add New Project → import the repo (Framework: Vite).
5. **Paste the same 6 variables** into Vercel → Settings → Environment Variables, then Deploy. Open `https://your-app.vercel.app/host` and show the QR code.

Netlify works too (`public/_redirects` handles routing). Turn the Demo checkbox off on `/` and `/host` to use live data.

## Notes
- Ranking: score (high to low), then total time in ms (low to high).
- Timer: from "Start Quiz" click to the final answer click.
- One attempt per browser (localStorage). Resetting the leaderboard also unlocks every phone.
- Edit questions in `src/questions.js` (`answer` is the 0-based correct option).
- The rules above are open for a one-off class game; delete the database afterwards.
