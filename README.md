# The Diplomatic Academy — Vercel (no login, local-storage progress)

No accounts, no database. Progress is saved directly in your browser via
`localStorage`. The only thing this needs from a server is one small
function that safely holds your Anthropic API key.

## Deploy steps

1. **Get an API key** at <https://console.anthropic.com> (Anthropic bills
   this separately from your Claude.ai plan — cheap for personal use).

2. **Push this folder to a GitHub repo** (replace the old one, or a fresh
   repo — either works):
   ```
   git init
   git add .
   git commit -m "Diplomatic Academy"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

3. **Import the repo in Vercel**: New Project → pick the repo → Vercel
   auto-detects Vite (thanks to `vercel.json`) → Deploy.

4. **Add the API key**: Project Settings → Environment Variables →
   `ANTHROPIC_API_KEY` = your key from step 1 → Save → then **Redeploy**
   (Deployments tab → ⋯ → Redeploy) so the function picks it up.

5. Open the `.vercel.app` URL it gives you. That's it — no login screen,
   no setup, just start using it. On your phone, open the same URL and
   optionally "Add to Home Screen."

## Good to know

- Progress is per browser. Clearing your browser's site data, or opening
  the app in a different browser/device, starts fresh. If you ever want
  progress to follow you across devices, that requires adding accounts
  back in — just ask and it can be layered on later without starting over.
- `api/claude.js` is the only server-side piece — it forwards requests to
  Anthropic and keeps your key out of the browser.
