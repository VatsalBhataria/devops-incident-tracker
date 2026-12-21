# DevOps Incident & Post-Mortem Tracker

A full-stack **MERN** web application built to help engineering and DevOps teams log production incidents, monitor severity and investigation status, and document root-cause post-mortem notes in one centralized dashboard.

- **Candidate:** Bhataria Vatsal Nileshbhai
- **Assessment:** Software Developer Intern — Frigga Cloud Labs
- **Repository:** https://github.com/VatsalBhataria/devops-incident-tracker

---

## Problem Statement

During production outages, engineering teams often scatter incident updates across chat threads, spreadsheets, and tickets. That makes it hard to answer basic operational questions quickly:
- Which services are currently impacted?
- How many incidents are **Open**, **Investigating**, or **Resolved** right now?
- What caused past incidents, and how were they fixed?

**DevOps Incident & Post-Mortem Tracker** solves this with a clean, searchable incident dashboard backed by MongoDB Atlas and a validated Express REST API.

---

## Features & User Workflows

- **Live Global Summary Cards:** Displays total counts for `Total`, `Open`, `Investigating`, and `Resolved` incidents directly from MongoDB aggregation (`GET /api/incidents/stats`), so totals stay accurate even while search or filters are active.
- **Full CRUD Lifecycle:**
  - **Create:** Log a new incident with title, affected service, severity (`Low`, `Medium`, `High`, `Critical`), status (`Open`, `Investigating`, `Resolved`), description, and optional root-cause/post-mortem notes.
  - **Read:** Browse incidents sorted newest-first in a responsive dark-mode card grid with clear severity/status badges, service pills, and timestamps.
  - **Update:** Edit any field in the modal form. Marking an incident `Resolved` automatically records `resolvedAt`; reopening clears it.
  - **Delete:** Inline two-step confirmation (`Delete` → `Confirm` / `Cancel`) prevents accidental removal without intrusive browser popups.
- **Search & Multi-Filter:** Debounced search (200 ms) across title, service, and description, combined with status and severity filters plus a **Clear** button. Search input is regex-escaped on the backend to prevent malformed query crashes.
- **Validation & Error Handling:**
  - Client-side required-field validation, character counters (`120`/`80`/`2000`), and `Escape`-key modal dismissal.
  - Backend Mongoose schema validation, field whitelisting against mass assignment, and centralized JSON error handling for `400` (validation, malformed JSON, invalid `ObjectId`, invalid filter params), `404` (missing record / unknown route), and `409` (duplicate key).
- **Race-Condition Safe Fetching:** Frontend uses `AbortController` so rapid filter/search typing never overwrites newer API responses with stale ones.

---

## Technologies Used

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 8, Axios, Lucide React, CSS3 (dark-mode theme) |
| Backend | Node.js, Express 5, CORS, dotenv |
| Database | MongoDB Atlas, Mongoose 9 |
| Testing & Linting | Node.js built-in test runner (`node:test`), `oxlint` |
| AI Development Tool | **Code0 (CodeZero)** VS Code Extension (`frigga.code0`) |

---

## Application Architecture

```mermaid
flowchart LR
    U["User (Browser)"] --> R["React + Vite Client\n(components + services/api.js)"]
    R -->|"Axios REST / JSON"| E["Express 5 API\n(/api/incidents)"]
    E --> C["Controllers & Validation\n(incidentController.js)"]
    C --> M["Mongoose Model\n(Incident.js)"]
    M --> D[("MongoDB Atlas")]
    E --> H["Centralized Error Handler\n(errorHandler.js)"]
```

### Project Structure

```text
devops-incident-tracker/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── FilterBar.jsx        # Search, status/severity dropdowns & clear button
│   │   │   ├── IncidentCard.jsx     # Card layout, badges, post-mortem box & inline delete confirm
│   │   │   ├── IncidentModal.jsx    # Create/edit dialog with validation & character counters
│   │   │   └── StatsGrid.jsx        # Global KPI summary cards
│   │   ├── constants/
│   │   │   └── incidents.js         # Shared severity/status options & default state
│   │   ├── services/
│   │   │   └── api.js               # Axios instance (env-driven VITE_API_URL) & API helpers
│   │   ├── App.jsx                  # Orchestration, debounced fetching & AbortController
│   │   ├── index.css                # Responsive dark-mode design system
│   │   └── main.jsx                 # React entry point
│   ├── .env.example
│   ├── index.html
│   └── package.json
├── server/
│   ├── config/
│   │   └── db.js                    # MongoDB connection helper
│   ├── controllers/
│   │   └── incidentController.js    # CRUD handlers, stats aggregation, regex escaping, payload whitelist
│   ├── middleware/
│   │   └── errorHandler.js          # Centralized JSON error middleware
│   ├── models/
│   │   └── Incident.js              # Mongoose schema, validators & indexes
│   ├── routes/
│   │   └── incidentRoutes.js        # /api/incidents & /api/incidents/stats routes
│   ├── tests/
│   │   └── api.test.js              # Automated unit & route tests (node:test)
│   ├── .env.example
│   ├── server.js                    # Express app setup, health check, 404 & graceful startup
│   └── package.json
├── screenshots/
│   ├── code0-review.png             # Code0 (CodeZero) extension reviewing controller changes
│   ├── dashboard.png                # Main dark-mode dashboard view
│   └── incident-modal.png           # Log New Incident modal
├── .gitignore
└── README.md
```

---

## API Reference

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description | Status Codes |
| --- | --- | --- | --- |
| `GET` | `/health` | API health check | `200` |
| `GET` | `/incidents/stats` | Global counts grouped by status | `200`, `500` |
| `GET` | `/incidents` | List incidents (supports `?search=`, `?status=`, `?severity=`) | `200`, `400`, `500` |
| `GET` | `/incidents/:id` | Get a single incident by MongoDB `ObjectId` | `200`, `400`, `404` |
| `POST` | `/incidents` | Create a new incident | `201`, `400`, `500` |
| `PUT` | `/incidents/:id` | Update an incident (auto-manages `resolvedAt`) | `200`, `400`, `404` |
| `DELETE` | `/incidents/:id` | Delete an incident | `200`, `400`, `404` |

### Data Model (`Incident`)

| Field | Type | Validation / Default |
| --- | --- | --- |
| `title` | `String` | Required, trimmed, max `120` chars |
| `service` | `String` | Required, trimmed, max `80` chars |
| `severity` | `String` | Enum: `Low`, `Medium`, `High`, `Critical` (default: `Medium`) |
| `status` | `String` | Enum: `Open`, `Investigating`, `Resolved` (default: `Open`) |
| `description` | `String` | Required, trimmed, max `2000` chars |
| `rootCause` | `String` | Optional, trimmed, max `2000` chars (default: `""`) |
| `resolvedAt` | `Date \| null` | Auto-set when status becomes `Resolved`; cleared when reopened |
| `createdAt` / `updatedAt` | `Date` | Auto-managed via Mongoose `timestamps: true` |

---

## Setup & Installation

### Prerequisites
- Node.js `v18+` (developed and verified on Node `v24`)
- npm
- A MongoDB Atlas cluster URI (or local MongoDB instance)

### 1. Clone the repository

```bash
git clone https://github.com/VatsalBhataria/devops-incident-tracker.git
cd devops-incident-tracker
```

### 2. Configure & install the Backend

```bash
cd server
npm install
cp .env.example .env
```

Update `server/.env` with your MongoDB connection string:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/devops-incident-tracker?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
```

### 3. Configure & install the Frontend

```bash
cd ../client
npm install
cp .env.example .env
```

`client/.env` (optional for local default):

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Running the Application

Open two terminals from the project root:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend Client (`http://localhost:5173`):**
```bash
cd client
npm run dev
```

---

## Testing, Linting & Verification

### Automated Checks

```bash
# Backend unit & HTTP route tests (node:test)
cd server && npm test

# Frontend lint (oxlint) & production build (Vite)
cd client && npm run lint && npm run build
```

Latest verified results:
- **Backend tests (`npm test`):** `13 passed, 0 failed` (model validation, regex escaping, field whitelisting, error-handler status mapping, health check, 404 JSON, invalid query filter `400`).
- **Frontend lint (`npm run lint`):** `0 warnings, 0 errors`.
- **Frontend build (`npm run build`):** Built cleanly with Vite.

### Live MongoDB Atlas API Verification

The following end-to-end API checks were executed against MongoDB Atlas (and the smoke-test record was deleted afterward):

| Test Case | Expected | Actual |
| --- | --- | --- |
| `GET /api/health` | `200 ok` | `200 ok` |
| `GET /api/incidents/stats` | `200` with status counts | `200 { total: 5, Open: 2, Investigating: 1, Resolved: 2 }` |
| `POST /api/incidents` (valid payload) | `201` created, `resolvedAt: null` | `201`, `resolvedAt: null` |
| `GET /api/incidents?search=(v2.*)` | `200`, safe literal match | `200`, matched record |
| `PUT /api/incidents/:id` (`status: "Resolved"`) | `200`, `resolvedAt` set | `200`, `resolvedAt` populated |
| `PUT /api/incidents/:id` (`status: "Open"`) | `200`, `resolvedAt: null` | `200`, `resolvedAt: null` |
| `GET /api/incidents/not-a-valid-id` | `400` invalid ObjectId | `400 Invalid incident ID format` |
| `GET /api/incidents/000000000000000000000000` | `404` not found | `404 Incident not found` |
| `POST /api/incidents` (empty title/missing fields) | `400` validation messages | `400` joined Mongoose messages |
| `POST /api/incidents` (malformed JSON) | `400` JSON syntax message | `400 Invalid JSON payload in request body` |
| `PUT /api/incidents/:id` (no allowed fields) | `400` validation error | `400 No valid fields provided for update` |
| `DELETE /api/incidents/:id` | `200` deleted | `200 Incident deleted successfully` |

---

## Screenshots

### Dashboard
![DevOps Incident & Post-Mortem Tracker Dashboard](./screenshots/dashboard.png)

### Create Incident Modal
![Log New Incident Modal](./screenshots/incident-modal.png)

### Code0 (CodeZero) Review Session
![Code0 VS Code Extension reviewing incidentController.js](./screenshots/code0-review.png)

---

## AI Development Experience (Code0 / CodeZero)

Throughout development, I used the **Code0 (CodeZero) VS Code extension** (`frigga.code0`) to review changes, reason about edge cases, and validate error-handling behavior rather than blindly accepting generated code.

### Recorded Code0 Review Output (`screenshots/code0-review.png`)

When running **CodeZero → `review all changes`** (`planning` mode, `Code-Zero` agent) on the backend updates, Code0 produced the following review output:

> **Verdict:** keep `res.statusCode === 200 ? 500 : res.statusCode` unchanged.
>
> **Change 2 — `incidentController.js`: 404 throw → direct 404 JSON — APPROVED**
>
> Both reviewers found this safe and correct for `getIncidentById`, `updateIncident`, and `deleteIncident`:
> - `return res.status(404).json({ message: 'Incident not found' })` short-circuits cleanly (no `"headers already sent"` error), produces the same `{ message }` response shape the error handler uses, and avoids routing a normal 404 through error middleware/logging.
> - `CastError → 400` still flows through `errorHandler` intact (invalid ID → Mongoose `CastError` → `400` `'Invalid incident ID format'`).
> - `ValidationError → 400` still intact (`runValidators: true` on `findByIdAndUpdate`).
>
> **Missing (optional):** No test suite is available in this environment to run automatically. Suggested manual checks once applied:
> - Malformed ObjectId → `400` `{ message: 'Invalid incident ID format' }`
> - Valid-but-nonexistent ID → `404` `{ message: 'Incident not found' }`

### Specific Development Activities

1. **Reviewing Controller 404 Error Handling (`server/controllers/incidentController.js`)**
   - **How Code0 helped:** Reviewed the refactor from throwing an error after `res.status(404)` to returning `res.status(404).json({ message: 'Incident not found' })` directly in `getIncidentById`, `updateIncident`, and `deleteIncident`, and approved the change as shown above.
   - **Independent verification:** Confirmed that `CastError` (invalid `ObjectId`) and `ValidationError` still flow cleanly through `errorHandler`, verified response shapes matched `{ message }`, and tested both invalid and nonexistent IDs directly against the live MongoDB Atlas API.
   - **Outcome:** Cleaner, more predictable 404 responses with no risk of `"headers already sent"` errors (`screenshots/code0-review.png`).

2. **Validating Error-Handling Edge Cases (`server/middleware/errorHandler.js`)**
   - **How Code0 helped:** Confirmed keeping `res.statusCode === 200 ? 500 : res.statusCode` unchanged and highlighted the exact status-code checks to verify (malformed `ObjectId` → `400`, valid-but-missing `ObjectId` → `404`, and `ValidationError` → `400`).
   - **Independent verification:** Extended the middleware to also handle malformed JSON payloads (`SyntaxError` → `400`), duplicate key errors (`11000` → `409`), and unknown routes (`404` JSON), then verified every branch with automated `node:test` assertions.
   - **Outcome:** Consistent JSON error responses across all invalid request paths.

3. **Schema & Controller Hardening (`server/models/Incident.js`, `server/controllers/incidentController.js`)**
   - **How Code0 helped:** Helped evaluate input validation and query safety across the Express CRUD endpoints.
   - **Independent verification:** Added schema `maxlength` limits, explicit field whitelisting (`buildIncidentPayload`) to prevent mass assignment, regex escaping (`escapeRegex`) for search input, query filter enum validation, and `resolvedAt` lifecycle tracking. Verified with live MongoDB Atlas CRUD calls (including searching literal `(v2.*)`).
   - **Outcome:** Safer, production-minded REST API with zero unhandled regex or payload edge cases.

4. **Frontend Modularization & Bug Fixing (`client/src/`)**
   - **How Code0 helped:** Assisted in reviewing React component structure and dark-mode UI/modal styling across commits.
   - **Independent verification:** Discovered and fixed a CSS class mismatch where `sev-Medium`/`status-Open` failed to match lowercase badge rules in `index.css`, split the monolithic `App.jsx` into focused components (`StatsGrid`, `FilterBar`, `IncidentCard`, `IncidentModal`), added global stats fetching so filters no longer zero out dashboard counts, and added `AbortController` to prevent stale search races. Verified with `npm run lint` (0 warnings/errors) and `npm run build`.
   - **Outcome:** Maintainable, responsive UI with accurate KPI cards and inline delete confirmation.

5. **Automated Test Suite & Verification (`server/tests/api.test.js`)**
   - **How Code0 helped:** Flagged in the review output that no automated test suite existed in the environment and listed the key edge-case checks to run.
   - **Independent verification:** Built a zero-dependency `node:test` suite covering model validation, helper functions, error-handler mappings, and HTTP routes, replaced deprecated `validateSync` calls with `validate` for Mongoose 9 compatibility, and verified all 13 tests pass plus live Atlas round-trip testing.
   - **Outcome:** Repeatable `npm test` verification with zero external test framework overhead.

---

## Known Limitations & Future Improvements

- **No authentication/authorization:** Any user with access to the UI or API can create, edit, or delete incidents (suitable for a single-team assessment scope; JWT/role-based auth would be the next step for production).
- **No pagination:** `GET /api/incidents` returns all matching incidents. Adding `page`/`limit` pagination is recommended for very large datasets.
- **Screenshot timing:** `dashboard.png` and `incident-modal.png` were captured before the final badge CSS and header refresh-button polish; running the updated app locally will show the colored severity/status pills, service pills, and inline delete confirmation.
- **Future enhancements:** Incident timeline/comments, Slack/email alert webhooks, CSV/Markdown post-mortem export, and Docker Compose setup.
