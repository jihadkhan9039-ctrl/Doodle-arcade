# Doodle Arcade

Static gaming site (plain HTML/CSS/JS) on **Cloudflare Pages**, with global statistics in **Cloudflare D1** via Pages Functions.

```
public/            <- the website (build output directory)
  index.html  games/  about/  statistics/  404.html  _headers  _routes.json
  css/ js/ data/games.json assets/
  games/animal-battle.html   Doodle Wars (your original game, code unchanged)
  games/random-battle.html   Random Battle mode (new)
  games/not-a-robot.html     I'm Not a Robot (new)
functions/api/track.js, stats.js   backend API (D1)
migrations/0001_initial.sql        database schema
wrangler.jsonc                     Pages + D1 config
```

## Your original game
`Doodle_Crash.html` was split, not rewritten: artwork/stats → `js/art.js`, game logic → `js/animal-battle.js`, styles → `css/animal-battle.css`. The old landing page and its "Download Project ZIP" button were replaced by this site (the button is a hidden stub so no code breaks). Only changes: Home/Main Menu go to `games/`, an extra "Random Battle" link, and a play event on START.

## Deploy from an Android phone (no PC needed)
1. Create a free GitHub account → **New repository** (e.g. `doodle-arcade`).
2. In the repo, **Add file → Upload files**. Upload the *contents* of this folder (`public`, `functions`, `migrations`, `wrangler.jsonc`, `README.md`). If the mobile uploader can't do folders, unzip first with Files by Google, or use github.dev in Chrome (desktop-site mode) and drag folders there. Commit.
3. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git** → pick the repo.
4. Build settings: **Framework preset: None · Build command: (empty) · Build output directory: `public`**. Save and Deploy.
5. Every later commit to GitHub redeploys automatically.

## Set up D1 (global statistics)
Dashboard only, no command line needed:
1. **Storage & Databases → D1 → Create database** named `doodle-arcade-db`. Copy its **Database ID** into `wrangler.jsonc` (`database_id`) and commit.
2. Open the database → **Console**, paste the whole of `migrations/0001_initial.sql`, run it.
3. Pages project → **Settings → Bindings → Add → D1 database**: variable name **`DB`**, select your database (Production and Preview). 
4. Pages project → **Settings → Variables and Secrets → Add secret** `HASH_SALT` = any long random string. This is stored only in Cloudflare, never in the frontend.
5. Redeploy (Deployments → Retry). Visit `/api/stats`: you should see JSON.

With a PC instead: `npx wrangler d1 create doodle-arcade-db`, `npx wrangler d1 migrations apply doodle-arcade-db --remote`, `npx wrangler pages secret put HASH_SALT`.

Until D1 is connected the site works, and the Statistics page and counters say they are unavailable instead of showing fake numbers.

## Backend behaviour
- `POST /api/track` accepts only `visit`, `play`, `captcha_complete` for three whitelisted game slugs; all SQL uses prepared statements.
- Visitors: counted once per day per salted SHA-256 of IP + user-agent + date (hashes deleted after the day; no raw IPs stored).
- Rate limit: 40 requests/minute per hashed IP (429 beyond that). Cross-origin POSTs are rejected.
- CAPTCHA results: percentage is recomputed on the server from the mistake count.
- `GET /api/stats` returns totals, per-game plays, today/month, recent plays, CAPTCHA completions.

## Notes
- "I'm Not a Robot" is fictional and entertainment-only (0 mistakes = 100%, 1 = 85, 2 = 70, 3 = 55, 4 = 40, 5+ = 20). Progress is kept in your browser's localStorage; the result card is a canvas that is also what gets downloaded as PNG (no external library).
- localStorage is used only for game progress, never for statistics.
