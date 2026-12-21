# Server — DevOps Incident & Post-Mortem Tracker

Express 5 + MongoDB Atlas (Mongoose 9) REST API for the DevOps Incident & Post-Mortem Tracker.

For full project documentation, architecture, screenshots, and Code0 AI development notes, see the root [README.md](../README.md).

## Scripts

- `npm start` — Start the production server (`node server.js`)
- `npm run dev` — Start with auto-reload (`nodemon server.js`)
- `npm test` — Run automated `node:test` suite (`tests/api.test.js`)

## Environment Variables

Copy `.env.example` to `.env` and set:

```env
PORT=5000
MONGO_URI=<your-mongodb-connection-string>
CLIENT_URL=http://localhost:5173
```
