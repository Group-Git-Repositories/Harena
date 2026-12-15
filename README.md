# Harena Coffee

A bilingual (English/Amharic) coffee house website built with TanStack Start, React, TypeScript, Tailwind CSS and Supabase.

## Development

```sh
git clone <this-repository-url>
cd harena-coffee
npm install
npm run dev
```

Set the required environment variables in a local `.env` file (never commit secrets):

- `VITE_SUPABASE_URL` / `SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY` / `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-side admin operations only)
- `DATABASE_URL` (Drizzle migrations)

## Scripts

- `npm run dev` — start the dev server
- `npm run build` — production build
- `npm run lint` — ESLint
- `npm test` — Vitest

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
- Supabase
