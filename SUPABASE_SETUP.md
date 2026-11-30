# CHANDAN EDITS — Supabase Setup Guide

Follow these steps to connect your live Supabase project to CHANDAN EDITS:

## 1. Create a Supabase Project
1. Sign in to [Supabase](https://supabase.com) and create a new project.
2. Open **Project Settings → API** and copy:
   - **Project URL** (`VITE_SUPABASE_URL` & `SUPABASE_URL`)
   - **anon public key** (`VITE_SUPABASE_ANON_KEY` & `SUPABASE_ANON_KEY`)

## 2. Configure Environment Variables
Add these variables in the AI Studio **Secrets** panel (or `.env` locally):
```env
VITE_SUPABASE_URL="https://YOUR-PROJECT-REF.supabase.co"
VITE_SUPABASE_ANON_KEY="your-anon-public-key"
SUPABASE_URL="https://YOUR-PROJECT-REF.supabase.co"
SUPABASE_ANON_KEY="your-anon-public-key"
```
> **Security Note:** Never put your `service_role` key in `VITE_*` variables or frontend files.

## 3. Run the Database Schema & RLS Migration
1. Open the **SQL Editor** in your Supabase Dashboard.
2. Copy the entire contents of `supabase/schema.sql` and click **Run**.
3. This creates all 11 tables, indexes, automatic timestamps, Row Level Security (RLS) policies, the `media` Storage bucket, and default category taxonomies (with **zero sample content**).

## 4. Disable Public Signups & Create the Owner Account
1. In Supabase Dashboard, go to **Authentication → Providers → Email**.
2. Keep **Email** enabled and disable public **Allow new users to sign up** under **Authentication → Sign In / Up** (so no visitor can self-register).
3. Go to **Authentication → Users → Add user**, enter `chandanrvchandanrv@gmail.com` with your chosen password, and check **Auto Confirm User**.
4. `supabase/schema.sql` automatically assigns `role = 'owner'` and seeds Chandan RV's profile when `chandanrvchandanrv@gmail.com` exists in `auth.users` (if you created the user before running `schema.sql`, re-running `schema.sql` links it automatically).

## 5. Access the Private Owner Dashboard
- Public site: `/`
- Private owner login: `/owner/login`
- Private owner dashboard: `/owner/dashboard`
