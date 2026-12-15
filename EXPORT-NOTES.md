# Harena Coffee source export

This ZIP includes the current source code, dependency lockfile, and existing schema/migrations. It does not include installed dependencies, build output, Git history, environment files, live Cloud data, user accounts, or private uploaded media.

## Run locally

1. Install Bun.
2. Run `bun install` in this folder.
3. Set the environment variables required by the integrations in your own `.env` file. Do not commit secrets.
4. Run `bun run dev`.

The application uses a hosted Supabase backend. Running the source does not create a separate backend instance or copy live content. Photos referenced by URL remain hosted assets, not bundled originals.

Administrator editing tools and QR downloads remain unfinished; the private workspace displays a status page.

Historical migration seeds and asset filenames may retain the previous name. The live Cloud content and current website use Harena Coffee.
