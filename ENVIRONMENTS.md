# Frontend environment quick start

The full walkthrough, including backend setup, production deployment, cookies, and new-engineer secrets, is in the backend repository's `ENVIRONMENTS.md`.

| Goal | Backend command (backend folder) | Frontend command (this folder) |
| --- | --- | --- |
| Local development | npm run dev | npm run dev |
| Local staging | npm run dev:staging | npm run dev:staging |

Frontend files:

- `.env.development`: VITE_API_URL=http://localhost:7000
- `.env.staging`: VITE_API_URL=http://localhost:7001
- `.env.production`: replace https://api.your-domain.com with your hosted production backend URL before building, or supply VITE_API_URL in the hosting build environment.

Vite chooses development for `npm run dev`, staging for `npm run dev:staging`, and production for `npm run build` or `npm run build:production`. `npm run build:staging` builds staging. These scripts are in package.json. The original .env no longer supplies a shared API address.

After editing local env files, restart Vite. After changing a deployed frontend's API address, rebuild and redeploy. Build output is `dist`. A hosted staging build needs a public staging API URL rather than localhost; set VITE_API_URL on the hosting build service or update .env.staging before building.

All VITE_ settings are public. Never put database passwords or JWT secrets in frontend configuration. Starting the frontend in staging mode does not change an already-running backend; start the matching backend separately.

A local `npm run dev:production` previews the frontend against the production API configured in .env.production. It does not deploy the website, and its requests can affect real data if connected to production.

New engineers receive backend secrets through an approved password/secret manager, or use a local development database and generate their own local JWT secret. Backend .env.example is the starting template; private backend env files are not included in Git.
