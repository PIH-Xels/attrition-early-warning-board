# Attrition Early-Warning Board

By team Pih-xels for the Mesa AI in HR Bootcamp. See who is likely to leave, why, what it costs, and act before the resignation. All data is fictional demo data; "today" is 6 Dec 2026.

Stack: Next.js (App Router) + TypeScript + Tailwind + Recharts + Supabase, deployed on Vercel. No login by design.

## Environment variables (server only, never committed)
- `SUPABASE_URL`
- `SUPABASE_SECRET_KEY`
- `ANTHROPIC_API_KEY` (optional: AI guide and notes fall back to templates)

## Run
`npm install` then `npm run dev`.
