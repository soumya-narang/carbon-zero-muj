# Carbon 0 · MUJ Net-Zero Tracker — Frontend

Next.js (App Router) frontend for the MUJ Net-Zero 2040 carbon-emission tracking platform.
It talks to the Express/MongoDB backend in `backend/` through its REST API.

## Getting started

1. Start the backend first (see `backend/`); by default it runs on `http://localhost:5000`.
2. Create `frontend/.env.local`:

   ```
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```

3. Install and run:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. Open http://localhost:3000.

## Pages

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Net-zero dashboard: emissions by scope, monthly trend, renewable share, SDG scores |
| `/login` | Public | Sign in with a department account |
| `/data-entry` | `ADMIN`, `DATA_OWNER` | Monthly activity data form (fields come from `GET /form-schema`), CSV bulk upload |
| `/entries` | `ADMIN`, `DATA_OWNER` | Submitted entries with calculated kgCO₂e |
| `/emission-factors` | Public (edit: `ADMIN`) | Emission factors used in calculations |

Role checks in the UI only control what is shown; the backend enforces permissions.

## API endpoints used

| Endpoint | Used by |
|---|---|
| `POST /auth/login`, `GET /auth/me` | Sign-in and session restore |
| `GET /form-schema` | Data-entry form (filtered to the user's department) |
| `POST /entries`, `POST /entries/bulk-csv`, `GET /entries` | Data entry, CSV upload, entries list |
| `GET /dashboard/summary`, `/dashboard/trends`, `/dashboard/sdg` | Dashboard and sign-in page stats |
| `GET /emission-factors`, `PATCH /emission-factors/:id` | Emission factors page |

## Project structure

```
app/            pages (App Router)
components/     navigation, auth guard, icons
lib/api.js      fetch wrapper (base URL, auth header, error handling)
lib/auth.js     session context (token, user, login/logout, role helpers)
lib/fiscal.js   Indian fiscal-year helpers (April–March)
lib/useApiData.js  data-loading hook
```

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run lint` — ESLint
