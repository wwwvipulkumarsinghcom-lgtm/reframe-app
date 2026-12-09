# Reframe

A guided self-reflection journal grounded in Cognitive Behavioural Therapy (CBT), with an AI companion that gently identifies thinking patterns in your writing.

**Live app:** https://reframe-app-production-d7ec.up.railway.app

---

## What it does

Reframe helps users understand their own thinking patterns over time through three core features:

1. **Baseline assessment** — a 10-question self-check-in based on the 10 classic CBT cognitive distortions, establishing a personal baseline
2. **AI-powered journaling** — write freely; an AI companion reflects back potential thinking patterns it notices, asks one Socratic follow-up question, and never diagnoses
3. **Pattern dashboard** — charts showing which distortions appear most across your entries, mood over time, and how your baseline compares to your journal patterns

---

## Why it exists

Most mental health apps are either clinical tools (requiring a professional) or wellness apps (too generic to be useful). Reframe sits in between — grounded in real CBT frameworks from books like *The Gift of Therapy*, *Cognitive Behavior Therapy: Basics and Beyond*, *The Body Keeps the Score*, *Maybe You Should Talk to Someone*, *Attached*, and *The Happiness Trap* — but designed for everyday self-reflection, not diagnosis.

---

## Tech stack

| Layer | Technology | Why |
|---|---|---|
| Framework | Next.js 14 (App Router) | Full-stack in one project — server components, API routes, and frontend together |
| Database | PostgreSQL (hosted on Neon) | Relational data with strict foreign key constraints — entries always have an owner |
| ORM | Prisma | Type-safe database queries, automatic migrations, prevents SQL injection |
| Auth | NextAuth.js + bcrypt | Session management, password hashing (cost factor 12), JWT tokens |
| AI | Google Gemini API | Free tier available; used server-side only, key never exposed to browser |
| Styling | Tailwind CSS + custom CSS variables | Psychology-informed color palette (soft blues, muted greens, warm neutrals) |
| Deployment | Railway | Supports Next.js + Prisma without special configuration |

---

## Architecture

```
reframe/
├── app/                          # Next.js App Router
│   ├── api/
│   │   ├── auth/[...nextauth]/   # NextAuth endpoint
│   │   ├── signup/               # Account creation (bcrypt, rate-limited)
│   │   ├── journal/              # Journal entry + AI companion pipeline
│   │   ├── assessment/           # CBT baseline assessment
│   │   └── account/              # Account deletion (password-confirmed)
│   ├── journal/                  # Journal UI + entry history
│   ├── assessment/               # 10-question baseline check-in
│   ├── dashboard/                # Pattern charts + mood timeline
│   ├── settings/                 # Account info + data deletion
│   ├── login/ signup/            # Auth pages
│   └── layout.tsx                # Root layout with SessionProvider
├── lib/
│   ├── auth.ts                   # NextAuth config + credentials provider
│   ├── prisma.ts                 # Prisma client singleton
│   ├── gemini.ts                 # Gemini API integration (server-side only)
│   ├── crisis-detection.ts       # Safety layer — keyword detection + helplines
│   ├── rate-limit.ts             # In-memory rate limiter with auto-cleanup
│   ├── sanitize.ts               # Input sanitization (null bytes, zero-width chars)
│   └── env.ts                    # Fail-fast env var validation
└── prisma/
    ├── schema.prisma             # 8-table schema with cascade deletes
    └── seed.ts                   # Seeds the 10 CBT distortions
```

---

## Database schema

8 tables with cascade deletes — deleting a user wipes all their data cleanly:

- `users` — accounts (email, bcrypt password hash)
- `accounts` + `sessions` — NextAuth OAuth/session tables
- `distortions` — the 10 CBT cognitive distortions (reference data, seeded)
- `assessments` — onboarding quiz responses and computed baseline scores
- `journal_entries` — content, mood rating, AI response
- `entry_distortions` — join table linking entries to detected distortions
- `crisis_events` — safety layer events, decoupled from AI pipeline

---

## Security

- **Secrets:** all in `.env`, gitignored, validated at startup
- **Passwords:** bcrypt with cost factor 12, never logged or returned
- **Rate limiting:** 5/min on login and signup, 10/min on journal, 3/hour on account deletion
- **IDOR protection:** every query scoped to `session.user.id` — never a client-supplied ID
- **Input sanitization:** null bytes and zero-width characters stripped before storage
- **Security headers:** CSP, X-Frame-Options, HSTS, Referrer-Policy, Permissions-Policy
- **AI output validation:** distortion names validated against database values before saving
- **Crisis safety layer:** keyword detection runs before AI, decoupled from AI pipeline
- **Account deletion:** requires typing confirmation phrase + password before any data is deleted

---

## Local setup

### Prerequisites
- Node.js 18+
- A PostgreSQL database (Neon free tier recommended)
- A Gemini API key (free at aistudio.google.com)

### Steps

```bash
# 1. Clone the repo
git clone https://github.com/wwwvipulkumarsinghcom-lgtm/reframe-app.git
cd reframe-app

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Fill in DATABASE_URL, NEXTAUTH_SECRET, NEXTAUTH_URL, GEMINI_API_KEY

# 4. Run database migration
npx prisma migrate dev --name init

# 5. Seed the 10 CBT distortions
npm run prisma:seed

# 6. Start the dev server
npm run dev
```

Visit `http://localhost:3000` — you should see "Distortions seeded: 10" confirming the database connection works.

---

## Crisis safety

This app includes a crisis detection layer that runs before any AI analysis. If a journal entry contains language suggesting self-harm or suicidal ideation, the AI analysis is skipped entirely and the following resources are shown instead:

- **Tele-MANAS** (Government of India, 24/7) — 14416
- **Vandrevala Foundation** (24/7) — 1860-266-2345
- **AASRA** (24/7) — +91 9820466726
- **International:** findahelpline.com

Red is reserved exclusively for crisis resources in the app's color system — it appears nowhere else.

---

## Acknowledgements

CBT frameworks drawn from:
- *The Gift of Therapy* — Irvin Yalom
- *Cognitive Behavior Therapy: Basics and Beyond* — Judith Beck
- *The Body Keeps the Score* — Bessel van der Kolk
- *Maybe You Should Talk to Someone* — Lori Gottlieb
- *Attached* — Amir Levine & Rachel Heller
- *The Happiness Trap* — Russ Harris

---

*This app is not a substitute for professional mental health care. If you are experiencing a mental health crisis, please contact a professional or one of the crisis resources listed above.*
