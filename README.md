# CloudPulse — Incident & Service Status Tracker

CloudPulse is a lightweight MERN-stack web application built to help engineering teams log, filter, and track cloud service incidents across their lifecycle (`Investigating` → `Identified` → `Resolved`).

## Features
- Create incidents with title, affected service, severity (`Low`–`Critical`), and notes.
- Filter incidents by status and update status in place.
- Delete resolved incidents with server-side validation and safe ObjectId checks.
- Health check endpoint at `/api/health`.

## Tech Stack
- **Frontend:** React.js
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose)
- **AI Tool:** Code0 VS Code Extension (`frigga.code0`)

## Project Structure
- `server.js` — Express server, MongoDB schema/model, REST API routes, validation, and error handling.
- `App.jsx` — React frontend for creating, filtering, updating, and deleting incidents.
- `App.css` — Clean, responsive styling.
- `package.json` — Dependencies and scripts.

## Setup & Run Instructions
1. Install dependencies:
   ```bash
   npm install
