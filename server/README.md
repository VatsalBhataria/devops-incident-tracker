# DevOps Incident & Post-Mortem Tracker

A full-stack MERN application built for tracking production incidents, affected services, severity levels, resolution statuses, and post-mortem root cause notes.

**Candidate:** Bhataria Vatsal Nileshbhai  
**Assessment:** Frigga Cloud Labs

---

## Features

- **Dashboard Summary Cards:** Live counts for Total, Open, Investigating, and Resolved incidents.
- **Full CRUD Operations:** Create, view, edit, and delete incidents persisted in MongoDB Atlas.
- **Search & Multi-Filter:** Search by title or service, and filter by severity (`Low`, `Medium`, `High`, `Critical`) and status (`Open`, `Investigating`, `Resolved`).
- **Centralized Error Handling:** Clean JSON API error responses for validation errors (`400`), invalid MongoDB ObjectIds (`400`), and missing records (`404`).

---

## Tech Stack

- **Frontend:** React (Vite), Axios, Lucide React
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas (Mongoose)
- **AI Tooling:** CodeZero (Code0) VS Code Extension

---

## Project Structure

```text
devops-incident-tracker/
├── client/                  # React frontend (Vite)
│   └── src/
│       ├── services/api.js  # Axios API client
│       ├── App.jsx          # Main dashboard, filters, CRUD modal
│       └── index.css        # Styling
├── server/                  # Express + MongoDB backend
│   ├── config/db.js         # MongoDB Atlas connection
│   ├── controllers/         # Incident CRUD logic
│   ├── middleware/          # Centralized error handler
│   ├── models/Incident.js   # Mongoose schema
│   ├── routes/              # API routes
│   └── server.js            # Entry point
├── screenshots/             # UI & CodeZero screenshots
└── README.md