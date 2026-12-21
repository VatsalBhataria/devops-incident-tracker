# Client — DevOps Incident & Post-Mortem Tracker

React 19 + Vite frontend for the DevOps Incident & Post-Mortem Tracker.

For full project documentation, architecture, screenshots, and Code0 AI development notes, see the root [README.md](../README.md).

## Scripts

- `npm run dev` — Start Vite dev server (`http://localhost:5173`)
- `npm run build` — Build production bundle into `dist/`
- `npm run lint` — Run `oxlint` checks
- `npm run preview` — Preview the production build locally

## Environment Variables

Copy `.env.example` to `.env` to override the default backend URL:

```env
VITE_API_URL=http://localhost:5000/api
```
