# Kokoodi Health Information Companion
![Kokoodi Health Companion](./image.png)
A public health-information web application for a Nigerian health-education charity. It serves
plain-language guidance across 8 health domains in **English** and **Nigerian Pidgin**, sourced live
from a Google Sheet that a non-technical team can edit directly, and includes an AI-powered "ask a
health question" companion grounded strictly in the published content.

---

## Live Demo & Repo

- Live URL: _add once deployed_
- GitHub: _add repo link_

---

## Key Features

- **8 Public Health Domains**: Maternal Health, Malaria Prevention, Nutrition, First Aid, Hygiene, Clean Water, Immunisation, and Family Planning.
- **Bilingual English & Nigerian Pidgin**: Toggle between locales with a visible fallback indicator when an article has no Pidgin translation yet.
- **Live Google Sheets content store**: The app reads three tabs (`Articles`, `Translations`, `Topics`) from a real Google Sheet at runtime via a service account. Editing a cell in the Sheet and clicking the sync button in the app updates what's shown — no code change, no redeploy.
- **Grounded AI Health Companion (`POST /api/ask`)**: Uses the Gemini API, given only the cleaned, published articles as context. Refuses medical dosage/diagnosis questions, off-topic questions, and questions not covered by the published content — pointing the user to a Primary Health Centre instead of guessing.
- **Deterministic ingest & cleaning pipeline**: Topic alias normalization, date-format normalization, status filtering, HTML stripping, and duplicate-cluster merging, run server-side on every sync.
- **Decision Log view**: In-app screen (and `DECISION_DOC.md`) showing the merge/drop ledger and cleaning stats for transparency.

---

## Architecture

Single Node/Express project (no separate frontend/backend deploys):

```
Google Sheet (3 tabs: Articles, Translations, Topics)
   │  service-account auth, read at runtime
   ▼
server/sheetsService.ts   — Sheets API v4 fetch + disk-CSV fallback
   ▼
server/contentStore.ts    — cleaning/normalization/merge pipeline, in-memory cache
   ▼
server.ts (Express)       — REST API + serves the Vite/React frontend
   ▼
src/ (React + Vite)       — UI, calls the API, never talks to Sheets or Gemini directly
```

- `GET /api/content?locale=en|pcm` — cleaned, published articles for the requested locale
- `GET /api/content/:id?locale=...` — single article
- `GET /api/topics` — canonical topic list
- `GET /api/decision-log` — merge ledger + cleaning stats, powers the in-app Decision Log view
- `GET /api/raw-sheet` — raw ingested rows, for auditing
- `POST /api/ask` — grounded Q&A (body: `{ question, locale }`)
- `POST /api/sync` — re-fetches from the live Google Sheet and re-runs the cleaning pipeline; also fires automatically once at server startup

No API keys are ever sent to the client. `GEMINI_API_KEY` and the Google service account
credentials are read server-side only, from environment variables.

---

## Content Store Schema

Designed so that adding a language or an article later is "add data," not "change schema" — English
is not a special-cased column, it's just `locale=en` rows in `Translations` like any other language.

### `Articles`
| Column | Type | Description |
|---|---|---|
| `id` | `string` | Canonical article ID, stable, never reused |
| `topic_id` | `string` | Raw topic string from the source; normalized against `Topics.aliases` at ingest |
| `status` | `string` | `published` or `draft` (only `published` renders publicly) |
| `last_updated` | various → `YYYY-MM-DD` | Normalized at ingest |
| `author` | `string` | Optional; blank falls back to "Clinical Editorial Team" in the UI |

### `Translations`
| Column | Type | Description |
|---|---|---|
| `article_id` | `string` | FK to `Articles.id` |
| `locale` | `string` | `en`, `pcm` today; `ig`/`yo`/`ha` are just new rows, no code change needed |
| `title` / `summary` / `body` | `string` | HTML stripped to plain text at ingest |

### `Topics`
| Column | Type | Description |
|---|---|---|
| `topic_id` | `string` | Canonical slug, e.g. `malaria` |
| `display_name` | `string` | e.g. "Malaria" |
| `aliases` | `string` (comma-separated) | Raw variants seen in source data, used only at ingest |

---

## Ingest & Cleaning Rules

1. **Topic normalization** — collapses raw variants/typos (`"MALARIA PREVENTION"`, `"Nutriton"`, `"Hygiene "`) to canonical slugs via the `Topics.aliases` lookup.
2. **Date normalization** — parses `YYYY-MM-DD`, `DD/MM/YYYY`, `YYYY/MM/DD`, `"Mon YYYY"`, `"Nth Month YYYY"`, and ISO datetimes into `YYYY-MM-DD`.
3. **Status filtering** — only exact `published`/`Published` renders publicly; `draft`, `TRUE`, `yes`, blank are excluded.
4. **HTML stripping** — plain text only in stored content.
5. **Near-duplicate merges**:
   - IDs 1, 2, 3 → kept as **1** (Malaria Prevention)
   - IDs 4, 5 → kept as **4** (Antenatal Care)
   - IDs 8, 9, 24 → kept as **8** (Handwashing)
   - IDs 14, 15 → kept as **14** (Immunisation Schedule)
6. **Draft exclusion** — source IDs 7 and 23 excluded.
7. **Result**: 24 raw source rows → 16 canonical published articles. All 10 real Pidgin translations map onto surviving IDs (1, 4, 6, 8, 10, 12, 14, 17, 18, 20) with zero orphans.

This ran against the actual supplied `health-content.csv` and `pidgin-translations.csv` — see
`scripts/seed-sheet.ts` for the exact code path, and `DECISION_DOC.md` for the full merge ledger
with real dropped-row titles and reasons.

---

## Local Setup

### 1. Install
```bash
npm install
```

### 2. Environment variables
Copy `.env.example` to `.env` and fill in:

```
GEMINI_API_KEY="your-gemini-api-key"

# Google Sheets live content store (see "Seeding a Live Google Sheet" below)
GOOGLE_SHEET_ID="your-sheet-id"
GOOGLE_SERVICE_ACCOUNT_EMAIL="your-service-account@project.iam.gserviceaccount.com"
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

If the three `GOOGLE_*` variables are absent, the app falls back to reading
`data/health-content.csv` and `data/pidgin-translations.csv` directly from disk — useful for local
development without Sheets credentials, but the live-editable-by-non-developers requirement only
holds when the Sheet is configured.

### 3. Seeding a live Google Sheet
1. Create a Google Cloud project and enable the **Google Sheets API**.
2. Create a service account, generate a JSON key, and note its `client_email` and `private_key`.
3. Create a blank Google Sheet with three tabs named exactly `Articles`, `Translations`, `Topics`,
   each with the header row matching the schema above.
4. Share the Sheet with the service account's email as **Editor**.
5. Copy the Sheet ID from its URL (`.../d/<SHEET_ID>/edit`) into `.env`.
6. Run the seed script to populate the tabs from the real CSVs:
   ```bash
   npx tsx scripts/seed-sheet.ts
   ```
7. Start the app:
   ```bash
   npm run dev
   ```
   Watch the console — on a correctly configured setup you should see
   `[Google Sheets Ingest] Successfully fetched 24 raw articles, 34 translations, 8 topics from live
   Google Sheet.` immediately at startup, not a fallback warning.

### 4. Verifying live sync
Edit any cell directly in the Google Sheet, then click the sync icon in the app's top navigation bar
(or `curl -X POST http://localhost:3000/api/sync`). Reload the page — your edit should appear with no
code change and no restart. This is the core, most heavily-weighted requirement in the brief, so it's
worth re-confirming this works before any demo or interview.

---

## Decision Document

See [DECISION_DOC.md](./DECISION_DOC.md) for the full write-up: brief interpretation, the complete
merge/drop ledger, schema extensibility reasoning, architecture trade-offs, how AI was used to build
this (including three real bugs the AI-generated code shipped with and how each was diagnosed and
fixed), and the roadmap for another week. Also viewable in-app under the **Decision Log** tab.# kokoodi-health
