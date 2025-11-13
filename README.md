# Nursing Pill Identification Coach 💊

AI-powered pill identification and exam readiness coach for **pre-nursing** and **RN** students.

> This started as a Cursor AI demo but is now a standalone product-style app I run locally, wired to my own Supabase backend.

---

## ✨ Features

- **Pill Explorer**
  - Browse a catalog of medications by name, imprint, color, shape, and nursing track.
  - Card-style layout with quick context (indication, common use cases, track tags).

- **Progress Coach**
  - Set an exam date and see **days remaining**.
  - Weekly study hours target + focus areas.

- **Signals Panel**
  - “Today’s signal” banner that surfaces weak content areas (e.g. anticoagulants).

- **Dark SaaS UI**
  - Built as if it were a real B2B/B2C nursing SaaS: responsive, dark theme, pill cards.

---

## 🧠 Tech Stack

- **Next.js 16** (App Router, TypeScript)
- **React** + modern component patterns
- **Tailwind CSS** for styling
- **Supabase** (Postgres) for future pill catalog + analytics
- **Node + TS Scripts** (`tsx`) for ingesting medication data (DailyMed-style)

---

## 🚀 Getting Started (Local)

```bash
# 1. Clone
git clone https://github.com/fasiryon/pillid.git
cd pillid

# 2. Install dependencies
npm install

# 3. Environment variables
# Create a file called .env.local in the project root with:

# Supabase base URL (from your Supabase project settings)
SUPABASE_URL=YOUR_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL

# Service role key (only for local ingest scripts – NEVER expose this on the client)
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY

# 4. Run dev server
npm run dev

# App will be available at:
#   http://localhost:3000/nursing-pill-id
