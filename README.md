# JEEVA — Digital Experiences

Interactive creative developer portfolio built with React, TypeScript, Vite, Three.js / React Three Fiber, GSAP, and Lenis—paired with a $0 free-tier lead automation backend, AI portfolio concierge, and Supabase-backed `/admin` console.

## $0 Free-Tier Setup Guide (Lead Automation, AI Concierge & Admin)

Copy [`.env.example`](.env.example) to `.env.local` for local development or add the variables below in **Vercel -> Project Settings -> Environment Variables**. Every integration is optional and degrades gracefully when unconfigured.

### 1. WhatsApp Instant Hand-off (`+91 9025864446`) — $0 / Zero Setup

- Works out of the box with no API keys.
- `POST /api/lead` always builds and returns a pre-filled `whatsappUrl` (`https://wa.me/919025864446?text=...`) containing the visitor's brief, so the concierge chat can offer one-tap WhatsApp hand-off.
- Override if needed via `VITE_WHATSAPP_NUMBER` and `WHATSAPP_NUMBER` (digits only, e.g. `919025864446`).

### 2. Supabase Auth, Live Availability & Leads — $0 Free Tier

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and execute `supabase/schema.sql` to create `portfolio_settings` and `portfolio_leads` with Row-Level Security.
3. In **Authentication -> Users**, create your admin email/password account for signing into `/admin`.
4. Copy your Project URL and `anon` public key from **Project Settings -> API** into:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. *(Optional)* Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (server-side only, never prefix with `VITE_`) if you want `POST /api/lead` to bypass anon RLS or fetch leads via `GET /api/lead`. Without `SUPABASE_SERVICE_ROLE_KEY`, `/api/lead` falls back to `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` for public inserts.

### 3. Telegram Bot Mobile Alerts — $0 Free Tier

1. Message [@BotFather](https://t.me/BotFather) on Telegram, run `/newbot`, and copy the bot token into `TELEGRAM_BOT_TOKEN`.
2. Send a message to your new bot, then retrieve your numeric chat ID via [@userinfobot](https://t.me/userinfobot) (or `https://api.telegram.org/bot<TOKEN>/getUpdates`) and set `TELEGRAM_CHAT_ID`.
3. `POST /api/lead` dispatches instant mobile alerts to your Telegram chat whenever a visitor submits a brief.

### 4. Web3Forms Email Delivery (`jeevasridhar80@gmail.com`) — $0 Free Tier

1. Go to [web3forms.com](https://web3forms.com/), enter `jeevasridhar80@gmail.com`, and verify your email to receive a free access key.
2. Set `WEB3FORMS_ACCESS_KEY` in Vercel environment variables.

### 5. Google Apps Script (Sheet Log + Gmail Alert + Visitor Auto-Reply) — $0 Free Tier

1. Create a new Google Sheet and open **Extensions -> Apps Script**.
2. Paste the contents of [`docs/google-apps-script.gs`](docs/google-apps-script.gs) into `Code.gs` and save.
3. Click **Deploy -> New deployment -> Web app**:
   - **Execute as:** Me (`jeevasridhar80@gmail.com`)
   - **Who has access:** Anyone
4. Authorize Mail/Sheets permissions and copy the `/exec` Web App URL into `GOOGLE_APPS_SCRIPT_URL` in Vercel.
5. Each incoming lead is logged as a row in your Sheet, emailed to `jeevasridhar80@gmail.com`, and receives a polite auto-reply if the visitor supplied an email address.

### 6. Google Gemini Free Tier Concierge (`gemini-2.0-flash`) — $0 Free Tier

1. Create a free API key in [Google AI Studio](https://aistudio.google.com/).
2. Set `GEMINI_API_KEY` in Vercel environment variables (server-side only).
3. `POST /api/chat` calls `gemini-2.0-flash` grounded strictly in Jeevanandham S's 8 verified repositories and experience. If `GEMINI_API_KEY` is missing or the free-tier quota is reached, `/api/chat` cleanly returns `{ mode: 'deterministic', reply: null }` so the UI switches to local deterministic responses without errors.

### Serverless API Reference

- `POST /api/chat` — Gemini Free Tier concierge endpoint with deterministic fallback.
- `POST /api/lead` — Validates brief + honeypot, dispatches in parallel to configured channels (Telegram, Web3Forms, Google Apps Script, Supabase REST), and returns `{ ok, delivered, whatsappUrl, fallbackMailtoOnly }`.
- `GET /api/lead` — Returns non-secret boolean status flags (`channels`) for configured $0 integrations.

## Adding Real Projects

1. Place project images or videos inside `public/projects/<slug>/` (or import from `src/assets/`).
2. Open `src/data/projects.ts` and update an existing slot or append a new `PortfolioProject` object.
3. Fill in `coverMedia`, `previewUrl`, `repositoryUrl`, `gallery`, and `caseStudy`.

## Adding Playground Experiments

1. Register metadata in `src/data/experiments.ts`.
2. Add a lazy-loaded study module in `src/components/playground/` and wire its `componentKey` in `src/components/PlaygroundSection.tsx`.

## Updating Contact & Availability

Edit `src/config/siteConfig.ts`, sign into `/admin` (backed by Supabase), or set `VITE_AVAILABILITY_STATUS` in Vercel environment variables.

## Scripts

```bash
npm run dev       # Start local dev server
npm run typecheck # Run strict TypeScript check
npm run build     # Build production bundle to dist/
npm run preview   # Preview production bundle locally
```
