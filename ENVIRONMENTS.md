# PawsRescue frontend configuration

Run the matching backend separately. For local development, run `npm run dev`
in both repositories. The frontend defaults to http://localhost:7000 for the API.
For local staging, run `npm run dev:staging` in both repositories (API port 7001).

Environment files are private to the checkout. For custom settings, copy
`.env.example` to `.env.development.local` and restart Vite. Use
`.env.staging.local` for staging. Avoid a shared .env.local for mode-specific values.
If pulling the change that stops tracking env files, save any local overrides first.

## Hosting

Set VITE_API_URL in the hosting build environment to the actual HTTPS API origin
without a trailing slash. Use separate values for staging and production.
Run `npm ci`, then `npm run build:staging` or `npm run build:production`.
Publish only dist. The default `npm run build` uses production mode.
Localhost and placeholder deployment addresses fail the build.
Changing browser settings requires a rebuild. The backend must allow the exact
website origin via FRONTEND_URL. Local production mode can affect real data.

Only VITE_API_URL and VITE_GOOGLE_MAPS_API_KEY are passed to application code.
Both are public. Use a separate browser key per environment restricted by website
and to Maps JavaScript API and Places API (New). Keep database credentials,
JWT signing secrets and AWS credentials out of frontend files and build settings.
