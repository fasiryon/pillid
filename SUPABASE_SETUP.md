# Supabase Setup Guide

## ✅ What's Been Set Up

1. **Supabase Client Libraries** - Created client utilities for both client and server-side usage
2. **API Route** - `/api/drugs` endpoint to fetch drugs from Supabase
3. **Data Mapper** - Function to map Supabase `drug_catalog` records to your `Pill` type
4. **Auto-fetch** - Your app now automatically tries to fetch from Supabase, with fallback to demo data

## 📋 Setup Steps

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Fill in:
   - **Name**: `pillid` (or your choice)
   - **Database Password**: (save this securely)
   - **Region**: Choose closest to you
4. Wait for project to be created (~2 minutes)

### 2. Run Database Migrations

1. In your Supabase dashboard, go to **SQL Editor**
2. Copy the contents of `supabase/migrations/20251113_add_pill_tables.sql`
3. Paste and run it in the SQL Editor
4. This creates:
   - `drug_catalog` table
   - `user_profiles` table
   - `analytics_events` table
   - All necessary indexes

### 3. Get Your Supabase Credentials

1. In Supabase dashboard, go to **Settings** → **API**
2. Copy these values:
   - **Project URL** (this is your `SUPABASE_URL`)
   - **anon/public key** (this is your `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - **service_role key** (this is your `SUPABASE_SERVICE_ROLE_KEY` - keep this secret!)

### 4. Set Environment Variables

#### For Local Development

Create a `.env.local` file in your project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

#### For Vercel Deployment

1. Go to your Vercel project dashboard
2. Go to **Settings** → **Environment Variables**
3. Add these variables:
   - `NEXT_PUBLIC_SUPABASE_URL` = Your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = Your anon key
   - `SUPABASE_SERVICE_ROLE_KEY` = Your service role key (for ingestion scripts)

### 5. Ingest Data from Open FDA API

The Open FDA API is **public and doesn't require an API key**. Your `ingestDailyMed.ts` script is the pipeline.

Run it locally to populate your database:

```bash
# Make sure you have .env.local set up first
npx tsx scripts/ingestDailyMed.ts ibuprofen
npx tsx scripts/ingestDailyMed.ts metformin
npx tsx scripts/ingestDailyMed.ts warfarin
# ... etc for other drugs
```

This will:
1. Fetch drug data from the Open FDA API
2. Map it to your database schema
3. Upsert it into your `drug_catalog` table

## 🔄 How It Works

### Data Flow

```
Open FDA API (Public, No Key Needed)
    ↓
ingestDailyMed.ts script (runs locally)
    ↓
Supabase drug_catalog table
    ↓
/api/drugs API route
    ↓
Your Next.js app (nursing-pill-id page)
```

### Current Behavior

- **If Supabase is connected**: App fetches real drug data from your database
- **If Supabase is not connected**: App falls back to demo data (your 5 hardcoded pills)

## 📝 Database Schema

Your `drug_catalog` table stores:
- `id` (UUID)
- `ndc` (National Drug Code)
- `brand_name`
- `generic_name`
- `labeler_name`
- `route` (oral, IV, etc.)
- `dosage_form` (tablet, capsule, etc.)
- `fda_id` (unique FDA identifier)
- `raw` (JSONB - full FDA API response)

## 🚀 Next Steps

1. **Run migrations** in Supabase SQL Editor
2. **Set environment variables** locally and in Vercel
3. **Ingest some drugs** using the script
4. **Test the app** - it should now show real data!

## ⚠️ Important Notes

- **Open FDA API is public** - No API key needed
- **Service Role Key is secret** - Never expose it in client-side code
- **Anon Key is safe** - Can be exposed (it's in `NEXT_PUBLIC_*` variables)
- The ingestion script uses the service role key for admin operations
- The app uses the anon key for read-only queries

