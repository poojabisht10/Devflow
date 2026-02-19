# 🚀 DevFlow — Complete Deployment Guide

Follow these steps in order. Total time: ~15 minutes.

---

## STEP 1 — Set Up Supabase (the database)

### 1a. Create a free Supabase project
1. Go to **https://supabase.com** and sign up (free)
2. Click **"New Project"**
3. Choose a name (e.g. `devflow`), set a strong database password, pick a region close to you
4. Wait ~2 minutes for the project to be ready

### 1b. Run the database schema
1. In your Supabase project, click **"SQL Editor"** in the left sidebar
2. Click **"New Query"**
3. Open the file `supabase/schema.sql` from this project
4. Copy the entire contents and paste it into the SQL editor
5. Click **"Run"** (green button)
6. You should see: `Success. No rows returned`

This creates all 9 tables with proper security rules.

### 1c. Get your API keys
1. In Supabase, go to **Settings → API** (gear icon in left sidebar)
2. Copy these two values:
   - **Project URL** → looks like `https://abcdefghij.supabase.co`
   - **anon / public key** → a long JWT string

---

## STEP 2 — Configure the project locally

### 2a. Create your environment file
In the project root folder, create a file called `.env` (copy from `.env.example`):

```bash
cp .env.example .env
```

Open `.env` and fill in your values:
```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 2b. Install and run locally
```bash
npm install
npm run dev
```

Open **http://localhost:3000** — you should see the login page.

Test it:
1. Click "Sign up free" and create an account
2. Check your email for a confirmation link and click it
3. Sign in — you should land on the Dashboard
4. Add some data — then open a different browser to confirm it saved to the cloud ✅

---

## STEP 3 — Deploy to Vercel (free hosting)

### Option A — Vercel CLI (fastest)
```bash
# Install Vercel CLI globally
npm install -g vercel

# Deploy (run from project root)
vercel

# Follow the prompts:
# ✔ Set up and deploy? → Y
# ✔ Which scope? → your account
# ✔ Link to existing project? → N
# ✔ Project name → devflow (or anything)
# ✔ Directory → ./
# ✔ Override settings? → N
```

When asked about **Environment Variables**, add:
- `VITE_SUPABASE_URL` = your URL
- `VITE_SUPABASE_ANON_KEY` = your anon key

Your app will be live at a URL like `https://devflow-abc123.vercel.app` 🎉

### Option B — GitHub + Vercel (recommended for ongoing use)
1. Push this project to a GitHub repo:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/devflow.git
   git push -u origin main
   ```

2. Go to **https://vercel.com** → "Add New Project"
3. Import your GitHub repo
4. In **Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Click **Deploy**

Every time you `git push`, Vercel auto-deploys. ✅

### Option C — Netlify (alternative)
```bash
npm run build
# Drag & drop the /dist folder to https://app.netlify.com/drop
# Then add env vars in Site Settings → Environment Variables
```

---

## STEP 4 — Add your domain (optional)

In Vercel:
1. Go to your project → **Settings → Domains**
2. Add a custom domain (e.g. `devflow.yourdomain.com`)
3. Follow DNS instructions

---

## How data storage works now

```
Your Browser (React app)
        ↕  HTTPS API calls
Supabase (PostgreSQL database, hosted in the cloud)
        ↕  Row Level Security
    Only YOUR rows are accessible to YOUR account
```

- ✅ Data synced across all devices (phone, laptop, etc.)
- ✅ Each user has isolated data (RLS enforces this at DB level)
- ✅ Free tier: 500MB storage, 50k monthly active users
- ✅ Automatic backups
- ✅ No server to manage

---

## Supabase Auth settings (important!)

By default, Supabase requires **email confirmation** before login.

To **disable** this for easier testing:
1. Supabase → **Authentication → Providers → Email**
2. Toggle off "Confirm email"

To **keep** email confirmation (recommended for production):
- Leave it on — users get a confirmation email, then can sign in

---

## Troubleshooting

**"Missing Supabase env vars" warning in console**
→ Check your `.env` file — make sure there's no extra space around the `=`

**"Invalid API key" error**
→ Make sure you copied the `anon/public` key, NOT the `service_role` key

**Data not saving / "row-level security" errors**
→ Re-run `supabase/schema.sql` — the RLS policies might not have been applied

**Can't log in after signing up**
→ Check your email for a confirmation link. Or disable email confirmation in Supabase Auth settings.

**Vercel deploy fails**
→ Make sure you added both env vars (`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`) in Vercel project settings

---

## Project structure recap

```
devflow/
├── .env                          ← your secrets (never commit this!)
├── .env.example                  ← template to share
├── supabase/
│   └── schema.sql                ← run this in Supabase SQL Editor
└── src/
    ├── lib/supabase.js           ← Supabase client
    ├── context/AuthContext.jsx   ← auth state (login/logout/session)
    ├── hooks/
    │   ├── useTable.js           ← generic CRUD hook (all pages use this)
    │   └── useStreak.js          ← streak tracking with upsert
    ├── pages/                    ← one file per section
    └── components/               ← Sidebar, Modal, shared UI
```

---

That's it! Your DevFlow is now a real, production-grade app with:
- 🔐 Secure authentication
- 🗄️ Cloud database
- 📱 Works on any device
- 🚀 Auto-deployed on every git push
