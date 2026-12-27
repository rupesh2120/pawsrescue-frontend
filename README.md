# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

## Nearby veterinary care

Clinic search uses the Google Maps JavaScript Places library, not public Overpass servers.
No backend is needed. Setup is required before clinic cards can load:

1. Create a Google Cloud project with billing enabled.
2. Enable **Maps JavaScript API** and **Places API (New)**.
3. Create a dedicated browser API key. Under application restrictions choose **Websites** and allow your local development URL (for example `http://localhost:5173/*`) and exact staging/production domains. Under API restrictions allow only those two APIs. Set quotas and billing alerts in Google Cloud.
4. Set `VITE_GOOGLE_MAPS_API_KEY=your_browser_key` in your local `.env.development.local` (or `.env.staging.local` for staging mode). Restart Vite; rebuild deployed bundles when changing the key.

Vite variables are visible in browser bundles. This key must be a referrer/API-restricted browser key; never put server credentials in it. No credentials are committed by this change.

Search returns up to 20 nearest veterinary-care listings within 15 km, widening to 50 km only for an empty response. Both government and private clinics are eligible. Google does not provide a reliable ownership field: labels are based only on explicit wording in the listing name; other clinics remain in All care. Coverage is not guaranteed. Searches stop waiting after 12 seconds, with no automatic retries or Overpass fallback. SDK requests already sent may still complete and incur charges after cancellation. Place results are kept only in component state, not persisted. Address suggestions use Photon with an 8-second timeout.

Before publishing, provide public application Terms of Use and Privacy Policy incorporating the Google terms/privacy requirements. Preserve Google Maps and third-party attributions with the results.

Provider setup: https://developers.google.com/maps/documentation/javascript/place-get-started
Key restrictions: https://developers.google.com/maps/api-security-best-practices
