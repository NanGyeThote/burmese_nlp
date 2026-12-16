# Frontend

React + TypeScript + Vite implementation of the Burmese NLP Linguistic Lab.

## Commands

```sh
npm install
npm run dev
npm run typecheck
npm run lint
npm run test
npm run build
```

Configure `VITE_API_BASE_URL` to use the FastAPI backend. Firebase Auth and Firestore require the `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, and `VITE_FIREBASE_APP_ID` environment variables. Without these, curated local presets and the mock NLP pipeline remain available.