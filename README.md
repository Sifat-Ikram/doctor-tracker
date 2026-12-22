# Doctor Tracker

## Live links

| Service | URL |
| ------- | --- |
| Frontend (live app) | https://doctor-tracker-bay-eight.vercel.app |
| Backend (REST API) | https://doctor-tracker-backend-navy.vercel.app/api |
| Backend health check | https://doctor-tracker-backend-navy.vercel.app/api/health |

## Description

Doctor Tracker is a secure administrative web application for small care teams and clinic admins. It lets an authenticated admin create and manage doctor profiles, keep a clean record of every patient, move patients between doctors, and see the whole operation at a glance through a visual dashboard. The project is split into two applications inside one repository: a Next.js frontend and a standalone Node.js/Express REST API, backed by MongoDB. Search, filtering, sorting and pagination all run on the server with indexed queries, so lists stay fast as records grow.

## Demo credentials

| Field | Value |
| ----- | ----- |
| Email | `admin@doctortracker.com` |
| Password | `Admin@12345` |

The admin account is created automatically on the first backend start if the database has no users (see `ADMIN_EMAIL` and `ADMIN_PASSWORD`). Change these values in the backend environment before your first deployment if you want different credentials.

## Features

- Admin login with an `httpOnly` cookie session; protected routes in the Next.js proxy, `AuthGate` and Express middleware.
- Dashboard with totals and three charts: patients per doctor, patients by condition, new patients per month, plus recent patients.
- Doctors list with search, filters (specialization, hospital, date range), sorting and pagination. Click a row or card to open the doctor details page.
- Doctor details page with profile summary, patient counts and the doctor's patient list (add, edit, delete patients).
- Patients list with search, filters (condition, status, gender, doctor, date range), sorting and pagination.
- Add and edit forms in modals, with validation errors under the matching fields.
- Specialization options come from the MongoDB `specializations` collection. The admin can add a new option from the doctor form and it is saved there.
- Delete confirmation and success and error notifications use SweetAlert2.
- Smooth transitions for dropdowns, modals, the sidebar drawer and page changes use Framer Motion.
- Custom teal-styled selects, combobox, date pickers and tables. Phones get stacked cards; tablets and desktops get tables.
- Deleting a doctor keeps their patients: the doctor link becomes empty and the patient status becomes `Cancelled`.

## Tech stack

| Layer | Technology |
| ----- | ---------- |
| Frontend | Next.js 16 (App Router, JavaScript), React 19, Tailwind CSS 4 |
| Data fetching / state | TanStack Query 5, Axios |
| Charts | Recharts 3 |
| Animation | Framer Motion |
| Notifications | SweetAlert2 |
| Date pickers | react-datepicker, `@floating-ui/react` |
| Icons | lucide-react, react-icons |
| Backend | Node.js, Express 5, REST API |
| Database | MongoDB with Mongoose 9 |
| Auth | JSON Web Token in an `httpOnly` cookie, bcrypt password hash |
| Security | helmet, CORS with credentials, express-rate-limit on login, express-validator |

## Project structure

```
trackDoctor/
├── backend/                     # Express REST API (deployed separately)
│   ├── api/index.js             # Vercel serverless entry
│   ├── server.js                # Local entry (node server.js)
│   ├── vercel.json              # Routes all requests to api/index.js
│   ├── .env.example
│   └── src/
│       ├── app.js               # Express app: security, CORS, routes, errors
│       ├── config/              # env + cached MongoDB connection
│       ├── constants.js         # Conditions, genders, statuses
│       ├── models/              # User, Doctor, Patient, Specialization (schemas + indexes)
│       ├── controllers/         # auth, doctors, patients, dashboard
│       ├── services/            # Shared patient list query
│       ├── middleware/          # requireAuth, validate, ensureDb, errors
│       ├── validators/          # express-validator chains
│       ├── routes/              # /api/auth, /api/doctors, /api/patients, /api/dashboard
│       └── utils/               # ApiError, asyncHandler, query helpers
└── frontend/                    # Next.js client (deployed separately)
    ├── .env.example
    ├── next.config.mjs          # API base URL + /api-proxy rewrite
    └── src/
        ├── proxy.js             # Route guard (redirects based on auth cookie)
        ├── app/
        │   ├── login/           # Login page
        │   └── (app)/           # Protected shell: dashboard, doctors, doctors/[id], patients
        ├── components/          # ui/, layout/, doctors/, patients/, dashboard/, auth/, providers/
        ├── hooks/               # TanStack Query hooks + useDebounce
        ├── lib/                 # Axios instance, error helpers, SweetAlert2 helpers, formatters
        └── constants/           # Conditions, statuses, sort options, colors
```

## Setup guide (local)

Requirements: Node.js 20 or newer, npm, and a MongoDB database (MongoDB Atlas or a local MongoDB server).

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env`:

| Variable | Description |
| -------- | ----------- |
| `PORT` | API port. Default `5000`. |
| `NODE_ENV` | `development` locally. Set `production` on Vercel. |
| `MONGODB_URI` | MongoDB connection string. Example: `mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/doctor-tracker` |
| `JWT_SECRET` | Long random string used to sign login tokens. |
| `JWT_EXPIRES_IN` | Token lifetime. Default `7d`. |
| `CLIENT_ORIGIN` | Frontend origin allowed with cookies. Default `https://doctor-tracker-bay-eight.vercel.app`. Comma-separated list for more origins. |
| `ADMIN_NAME` | Name shown for the admin user. |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Admin login. Created automatically when the database has no users. Password must be at least 8 characters. |

Start the API:

```bash
npm run dev
```

or

```bash
npm start
```

Check the local API at `http://localhost:5000/api/health`. It should show `"database": "connected"`.
The server still starts if `MONGODB_URI` is empty; API routes then answer with a clear `503` message until you add it.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
```

Edit `frontend/.env.local`:

| Variable | Description |
| -------- | ----------- |
| `NEXT_PUBLIC_API_URL` | Local API URL: `http://localhost:5000/api`. |
| `BACKEND_URL` | Only for Vercel: the live backend URL `https://doctor-tracker-backend-navy.vercel.app`. Leave empty locally. |

Start the app:

```bash
npm run dev
```

Open `http://localhost:3000` and log in with the demo credentials above. The live frontend is at https://doctor-tracker-bay-eight.vercel.app.

> **Data:** the app does not create sample data. The admin account is created automatically on first start; doctors and patients come from the MongoDB database. Add records through the UI or insert them directly into MongoDB.

### 3. Production build check

```bash
cd frontend && npm run build
cd backend && npm start
```

## Deployment (Vercel, two projects)

The frontend and backend deploy as two separate Vercel projects from the same repository.

### Backend project

Live URL: https://doctor-tracker-backend-navy.vercel.app

1. Import the repository in Vercel.
2. Set **Root Directory** to `backend`. Framework preset: **Other** (Express is served by `api/index.js` through `vercel.json`).
3. Add environment variables: `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `NODE_ENV=production`, `CLIENT_ORIGIN=https://doctor-tracker-bay-eight.vercel.app`, `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
4. Deploy and check `https://doctor-tracker-backend-navy.vercel.app/api/health`.

### Frontend project

Live URL: https://doctor-tracker-bay-eight.vercel.app

1. Import the same repository in Vercel.
2. Set **Root Directory** to `frontend`. Next.js is detected automatically.
3. Add environment variable `BACKEND_URL=https://doctor-tracker-backend-navy.vercel.app` (no trailing slash). Do not set `NEXT_PUBLIC_API_URL` on Vercel.
4. Deploy, then open `https://doctor-tracker-bay-eight.vercel.app` and log in.

With `BACKEND_URL` set, `next.config.mjs` adds a rewrite from `/api-proxy/*` to `https://doctor-tracker-backend-navy.vercel.app/api/*`. The browser calls the backend through the frontend's own domain, so the login cookie stays first-party and works across the two deployments. Both values are fixed at build time, so set them before the build and redeploy after any change.

## System architecture

```
Browser (Next.js client, TanStack Query + Axios)
        │
        │  Local:  http://localhost:5000/api  (CORS, credentials: include)
        │  Vercel: /api-proxy/*  -> Next.js rewrite -> BACKEND_URL/api/*
        ▼
Next.js server (proxy.js route guard + rewrite)
        │
        ▼
Express REST API (helmet, CORS, cookie-parser, JSON body limit)
        │
        ├── /api/health              public, no database needed
        ├── /api/auth/*              login (rate limited), logout, me
        ├── /api/doctors/*           protected by requireAuth
        ├── /api/patients/*          protected by requireAuth
        └── /api/dashboard           protected by requireAuth
        │
        ▼
MongoDB (Mongoose models: users, doctors, patients, specializations + indexes)
```

### Request flow

1. **Login.** The login page posts `{ email, password }` to `/api/auth/login`. The backend finds the user (bcrypt compare), signs a JWT and sets it in an `httpOnly` cookie (`SameSite=Lax` locally; `SameSite=None; Secure` in production). The response body contains only the user profile.
2. **Route protection.** `frontend/src/proxy.js` (Next.js 16 proxy, the former middleware) redirects requests without the cookie to `/login`, and sends logged-in users away from `/login`. `AuthGate` then calls `GET /api/auth/me` to verify the session with the backend before rendering any protected page.
3. **API protection.** Every protected Express route runs `requireAuth` (verifies the JWT from the cookie, or an `Authorization: Bearer` header), then input validators (`express-validator`), then the controller. Controllers read from MongoDB with `.lean()`, `.select()`, projections and parallel `Promise.all` queries.
4. **Lists.** The browser sends `page`, `limit`, `search`, filters and `sort` as query params. The backend builds one MongoDB filter, runs `find` and `countDocuments` in parallel, and returns `{ data, pagination }`. TanStack Query keeps the previous page on screen while the next one loads.
5. **Mutations.** Create, edit and delete run through TanStack Query mutations. On success, the related query keys (`doctors`, `doctor`, `patients`, `dashboard`) are invalidated, so every list, count and chart refreshes with fresh server data.
6. **Notifications.** Delete actions ask for confirmation with SweetAlert2. Create, edit, delete, login and logout actions show SweetAlert2 success or error notifications.
7. **Errors.** Express returns one JSON shape: `{ success: false, message, errors? }`. Axios helpers (`getErrorMessage`, `getFieldErrors`) show the message in a SweetAlert2 notification or a login error banner and field errors under the matching inputs. A `401` on a protected call sends the user back to `/login`.

### Data model

**Doctor:** `name`, `specialization`, `hospital`, `phone`, `email` (unique), `createdAt`, `updatedAt`.

**Specialization:** collection `specializations`, fields `name` (required, unique, case-insensitive), `createdAt`, `updatedAt`. This collection is the only source of specialization options. Insert the common options directly in MongoDB (for example `{ "name": "Cardiology" }`) or add them from the doctor form; the admin-added option is saved in the same collection. `/api/doctors/meta` returns every name from this collection in insertion order, plus any specialization already used by a doctor that is not in the collection yet.

**Patient:** `name`, `age` (0–120), `gender` (Male, Female, Other), `phone`, `email`, `condition` (Diabetes, Hypertension, Heart Disease, Asthma, Arthritis, Cancer, Thyroid, Other), `doctor` (ref Doctor, nullable), `status` (`Active` or `Cancelled`), `createdAt`, `updatedAt`.

**Patient rules**

- A patient added to a doctor starts as `Active`.
- Deleting a doctor never deletes patients. Their `doctor` becomes empty and their `status` becomes `Cancelled`.
- Editing a patient with a doctor saves as `Active`. Saving with no doctor saves as `Cancelled`.
- Deleting a patient from the Patients page, or from a doctor's patient list, removes the patient record permanently.

### Indexes

| Collection | Index | Serves |
| ---------- | ----- | ------ |
| doctors | `{ createdAt: -1 }` | Default list order, date filter + sort |
| doctors | `{ specialization: 1, createdAt: -1 }` | Specialization filter with newest-first order |
| doctors | `{ hospital: 1, createdAt: -1 }` | Hospital filter |
| doctors | `{ name: 1 }` (case-insensitive collation) | Name sort (A–Z / Z–A) |
| doctors | `email` unique | Duplicate email prevention, login lookups |
| patients | `{ createdAt: -1 }` | Default list order, monthly stats |
| patients | `{ doctor: 1 }` + `{ doctor: 1, createdAt: -1 }` | Doctor patient list, per-doctor counts, doctor filter |
| patients | `{ condition: 1, status: 1, createdAt: -1 }` | Condition + status filters |
| patients | `{ status: 1, createdAt: -1 }` | Status filter (Active / Cancelled) |
| patients | `{ gender: 1, createdAt: -1 }` | Gender filter |
| patients | `{ name: 1 }` (case-insensitive collation) | Name sort |

### API reference

Live base URL: `https://doctor-tracker-backend-navy.vercel.app/api`

All responses use `{ success, message?, data?, errors? }`. List endpoints add `pagination: { page, limit, total, totalPages, hasNextPage, hasPrevPage }`.

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/health` | Service and database status |
| POST | `/api/auth/login` | Log in, sets auth cookie (rate limited) |
| POST | `/api/auth/logout` | Clear auth cookie |
| GET | `/api/auth/me` | Current user |
| GET | `/api/doctors` | List doctors. Query: `page`, `limit`, `search`, `specialization`, `hospital`, `from`, `to`, `sort` (`newest`, `oldest`, `name_asc`, `name_desc`) |
| GET | `/api/doctors/meta` | Specializations from the database, distinct hospitals, and a short doctor list for selects |
| POST | `/api/doctors/specializations` | Add a specialization option to the `specializations` collection |
| POST | `/api/doctors` | Create doctor |
| GET | `/api/doctors/:id` | Doctor profile + patient counts |
| PUT | `/api/doctors/:id` | Update doctor |
| DELETE | `/api/doctors/:id` | Delete doctor; patients become unassigned + Cancelled |
| GET | `/api/doctors/:id/patients` | Patients of a doctor. Query: `page`, `limit`, `search`, `condition`, `status`, `gender`, `from`, `to`, `sort` |
| POST | `/api/doctors/:id/patients` | Add a patient under this doctor |
| DELETE | `/api/doctors/:id/patients/:patientId` | Delete a patient from the doctor's list |
| GET | `/api/patients` | List patients. Query: `page`, `limit`, `search`, `condition`, `status`, `gender`, `doctor` (id or `unassigned`), `from`, `to`, `sort` |
| POST | `/api/patients` | Create patient (doctor required) |
| GET | `/api/patients/:id` | Get patient |
| PUT | `/api/patients/:id` | Update patient; status follows the doctor link |
| DELETE | `/api/patients/:id` | Delete patient |
| GET | `/api/dashboard` | Totals, patients per doctor, patients by month (6 months), condition breakdown, recent patients |

## Technical decisions

### 1. TanStack Query + Axios instead of Redux Toolkit for server state

Almost all state in Doctor Tracker is **server state**: lists of doctors and patients, filter results, counts and dashboard numbers. Redux Toolkit (with `createAsyncThunk`) would make us write and maintain actions, reducers, loading/error flags and manual cache invalidation for every endpoint. Every screen would also re-render when an unrelated slice changes.

We chose TanStack Query with small Axios wrappers instead:

- **Caching by query key.** Each list query is keyed by its exact parameters, for example `["patients", "list", { page, limit, search, condition, from, to, sort }]`. Going back to a page you already loaded shows cached data instantly while it refreshes in the background.
- **No flash of empty content on filter or page changes.** `placeholderData: keepPreviousData` keeps the current rows visible and dims pagination while the next page loads. This avoids layout jumps and extra re-renders.
- **One invalidation point after mutations.** A doctor or patient change can affect four views (lists, doctor detail, counts, dashboard). After any mutation we invalidate the `doctors`, `doctor`, `patients` and `dashboard` keys. Every affected screen refetches once, and nothing else re-renders.
- **Less code, fewer bugs.** Loading, error and retry state come from the hook. Only `auth/me` skips retries, so an expired session shows the login page quickly.
- **Debounced search.** Search text is debounced by 350 ms before it becomes part of the query key, so typing does not fire a request per keystroke.

The only true client state is UI state: open modals, form values, the mobile sidebar and the active filters. It stays local to the page or a small context (`AuthProvider`, `ToastProvider`). Redux would add layers without adding value here.

### 2. `httpOnly` cookie session plus a same-origin proxy for the two Vercel deployments

The frontend and backend are separate apps on separate domains (`*.vercel.app`). A cross-site `httpOnly` cookie with `SameSite=None` relies on third-party cookies, which browsers increasingly block, and a token in `localStorage` can be read by any injected script. We chose a design that keeps the token away from JavaScript in both local and deployed setups:

- **Local:** the cookie is set by `http://localhost:5000` and read by `http://localhost:3000` (cookies ignore ports). Axios sends requests with `withCredentials: true`; Express allows only the origins listed in `CLIENT_ORIGIN` and sets `credentials: true` on CORS.
- **Vercel:** `BACKEND_URL` switches the frontend API base to `/api-proxy`, a Next.js rewrite to `BACKEND_URL/api/*`. The browser only talks to the frontend's own domain, so the cookie is first-party and `SameSite=Lax` keeps working. `CLIENT_ORIGIN` is still set to the frontend URL for direct API calls.
- **Production cookie flags:** with `NODE_ENV=production` on the backend, the cookie is `SameSite=None; Secure`. This also lets a direct cross-site call to the backend URL send the cookie.
- **Defense in depth:** `helmet` sets safe response headers, login is rate limited (10 attempts per 15 minutes in production), passwords are hashed with bcrypt, the JWT is signed with `JWT_SECRET`, and every protected route verifies it with `requireAuth` (also accepting `Authorization: Bearer` for API tools). Route protection exists in three places: the Next.js proxy (redirect), `AuthGate` (session check) and Express middleware (real authorization).

This is more moving parts than `localStorage`, but it gives the best security properties without adding a separate session store.

## Scripts

| Location | Command | Purpose |
| -------- | ------- | ------- |
| backend | `npm run dev` | Start API with nodemon |
| backend | `npm start` | Start API with Node |
| frontend | `npm run dev` | Start Next.js dev server |
| frontend | `npm run build` | Production build |
| frontend | `npm start` | Start production build |
| frontend | `npm run lint` | Lint the frontend source |
