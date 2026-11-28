# CIS 3339 Homework 1: Student Management System

A full-stack app for managing students, courses, and enrollments.

- **Frontend:** Vue 3 (Composition API, `<script setup>`), Vue Router, Pinia, built with Vite
- **Backend:** Node.js + Express 5 REST API
- **Database:** MongoDB Community Edition (local) via Mongoose

## Required software

| Software | Version |
| --- | --- |
| Node.js | 20 or newer (includes npm) |
| MongoDB Community Edition | 6.0 or newer, running locally on port 27017 |
| A modern browser | Chrome, Edge, Firefox, or Safari |

## Environment variables

Configuration lives in **`backend/.env`**, which is committed to the repository:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1
PORT=3000
```

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Yes | Local MongoDB connection string. The database does not need to exist. |
| `PORT` | No (default `3000`) | Port the Express server listens on. |

The file has no passwords or cloud credentials.

## 1. Start MongoDB Community Edition

The database **does not need to be created, seeded, or configured**. On first startup, the app creates the
`cis3339_homework1` database, its `students`, `courses`, and `enrollments` collections, and all indexes.

- **Windows:** MongoDB normally installs as a service and is already running. If not, open *Services*, start
  **MongoDB Server**, or run `net start MongoDB` in an Administrator terminal.
- **macOS (Homebrew):** `brew services start mongodb-community`
- **Linux:** `sudo systemctl start mongod`

Check that it is running: `mongosh --eval "db.runCommand({ ping: 1 })"` should print `{ ok: 1 }`.

## 2. Install, build, and start

Run these from the **project root** (the folder that contains this README):

```bash
npm install      # installs root, backend/, and frontend/ dependencies
npm run build    # compiles the Vue app into frontend/dist
npm start        # starts Express, which serves the API and the built app
```

## 3. Open the app

**http://localhost:3000**

You should see `Connected to MongoDB at 127.0.0.1:27017/cis3339_homework1` and
`Server running at http://localhost:3000` in the terminal.

If MongoDB is not running, the server prints a clear error and exits. Start MongoDB and run `npm start` again.

## Features

| Page | URL | What it does |
| --- | --- | --- |
| Students | `/students` | Add a student (name, ID, phone, ZIP), search by name or ID, view all students, delete a student |
| Courses | `/courses` | Add a course (ID, name), list all courses, delete a course |
| Enrollments | `/enrollments` | Enroll a student in a course using dropdowns filled from the database; pick a course to see its roster; remove a student from a course |

### Data rules

- Required fields are checked in the browser **and** on the server.
- Duplicate student IDs, course IDs, and enrollments are rejected (HTTP `409`). Unique indexes in MongoDB enforce
  this too.
- Course IDs are normalized (`cis 3339` → `CIS 3339`), so case or spacing differences can't create duplicates.
- An enrollment can only reference an existing student and course.
- Deleting a student or a course also deletes its enrollments (cascade delete).

## REST API

All endpoints are under `/api` and return JSON. Errors look like `{ "error": "message", "details": { "field": "message" } }`.

| Method | Endpoint | Description | Success |
| --- | --- | --- | --- |
| GET | `/api/health` | Server and database status | 200 |
| GET | `/api/students?q=` | List students; `q` searches by name (partial, any case) or exact ID | 200 |
| GET | `/api/students/:studentId` | Get one student | 200 |
| POST | `/api/students` | Body `{ name, studentId, phone, zip }` | 201 |
| DELETE | `/api/students/:studentId` | Delete student and their enrollments | 200 |
| GET | `/api/courses` | List courses | 200 |
| POST | `/api/courses` | Body `{ courseId, name }` | 201 |
| DELETE | `/api/courses/:courseId` | Delete course and its enrollments | 200 |
| GET | `/api/courses/:courseId/students` | Students enrolled in a course | 200 |
| GET | `/api/enrollments` | All enrollments | 200 |
| POST | `/api/enrollments` | Body `{ studentId, courseId }` | 201 |
| DELETE | `/api/enrollments/:id` | Remove one enrollment | 200 |

Error codes: `400` validation, `404` not found, `409` duplicate, `503` database unavailable, `500` unexpected.

## Project structure

```
.
├── package.json              # root scripts: install / build / start
├── backend/
│   ├── .env                  # MONGODB_URI and PORT (committed)
│   ├── server.js             # entry point: connect to MongoDB, then listen
│   └── src/
│       ├── config.js         # loads .env
│       ├── db.js             # connects and builds collections and indexes
│       ├── app.js            # Express app: API routes, static files, SPA fallback
│       ├── models/           # Mongoose schemas: Student, Course, Enrollment
│       ├── routes/           # students.js, courses.js, enrollments.js
│       ├── middleware/       # error handler, database-availability check
│       └── utils/            # validation rules, HttpError
└── frontend/
    ├── vite.config.js        # build output + dev proxy
    └── src/
        ├── main.js           # creates the app, installs Pinia and the router
        ├── App.vue           # layout: header, <RouterView>, toasts
        ├── router/           # routes for /students, /courses, /enrollments
        ├── stores/           # Pinia: students, courses, enrollments, notifications
        ├── api/client.js     # all fetch() calls to the API
        ├── components/       # reusable UI (forms, tables, fields, status, toasts)
        ├── views/            # one view per page
        └── utils/            # client-side validation
```

## Development mode (optional)

For hot reload while editing, run these in two terminals:

```bash
npm run dev:api   # Express on http://localhost:3000 (restarts on file changes)
npm run dev:web   # Vite on http://localhost:5173 (proxies /api to port 3000)
```

Then open http://localhost:5173. Grading uses the production steps above.

## Troubleshooting

- **"Could not connect to MongoDB"**: MongoDB isn't running. See step 1.
- **"The frontend has not been built yet"**: run `npm run build`, then `npm start`.
- **Port 3000 in use**: stop the other process, or change `PORT` in `backend/.env` and open that port instead.

## AI tools

AI development tools were used while building this project, as the assignment allows. I reviewed and tested all of
the code and can explain it.
