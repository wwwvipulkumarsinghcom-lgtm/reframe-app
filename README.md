# UNTANGLE

A guided self-reflection journal grounded in CBT (cognitive distortion patterns),
with an AI journaling companion. This is milestone 1: project scaffold + database.

## Prerequisites

- Node.js 18+
- A running PostgreSQL instance (local install, Docker, or a hosted service
  like Supabase / Neon / Railway)

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the env template and fill in your values:

   ```bash
   cp .env.example .env
   ```

   - `DATABASE_URL`: your Postgres connection string
   - `NEXTAUTH_SECRET`: generate one with `openssl rand -base64 32`
   - `ANTHROPIC_API_KEY`: your Claude API key (used server-side only, in
     milestone 5 for the journaling companion — not needed yet, but add it
     now so it's ready)

3. Run the first migration. This creates all tables (users, accounts,
   sessions, assessments, journal_entries, distortions, entry_distortions,
   crisis_events) from `prisma/schema.prisma`:

   ```bash
   npx prisma migrate dev --name init
   ```

4. Seed the 10 CBT cognitive distortions reference data:

   ```bash
   npm run prisma:seed
   ```

5. Start the dev server:

   ```bash
   npm run dev
   ```

   Visit `http://localhost:3000` — you should see "Distortions seeded: 10",
   confirming the app can read from Postgres through Prisma.

6. (Optional) Inspect your data visually:

   ```bash
   npm run prisma:studio
   ```

## Project structure

```
UNTANGLE/
├── app/                  # Next.js App Router pages
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── lib/
│   └── prisma.ts         # Prisma client singleton
├── prisma/
│   ├── schema.prisma     # Database schema
│   └── seed.ts           # Seeds the 10 distortions
├── .env.example
└── package.json
```

## What's next (milestone 2)

- NextAuth.js configuration (`app/api/auth/[...nextauth]/route.ts`)
- Onboarding assessment UI + scoring logic
- Journal entry UI + save flow
- Claude API integration for the journaling companion
- Crisis-detection safety layer (must ship before any AI analysis goes live)
