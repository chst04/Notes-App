# Index Cards — Notes App

A small full-stack file management system for text notes (title + content),
built for the Full Stack Web Developer intern pre-task. Notes are styled as
index cards pinned to a board — create, edit, and delete them, all backed
by a real REST API and a SQLite database.

**Stack:** Vue 3 (Vite) · Node.js + Express · SQLite (`better-sqlite3`) · Tailwind CSS

---

## Project structure

```
notes-app/
├── backend/          Express REST API + SQLite database
│   ├── src/
│   │   ├── db.js       database connection, schema, seed data
│   │   └── server.js   routes: GET/POST/PUT/DELETE /api/notes
│   ├── Dockerfile
│   └── package.json
├── frontend/         Vue 3 SPA
│   ├── src/
│   │   ├── components/
│   │   │   ├── NoteCard.vue      a single note, styled as an index card
│   │   │   ├── NoteForm.vue      create / edit form
│   │   │   └── ConfirmDialog.vue delete confirmation
│   │   ├── App.vue    top-level state + wiring
│   │   └── api.js     fetch wrapper for the backend
│   ├── Dockerfile
│   ├── nginx.conf     used only inside the Docker image
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Prerequisites

- Node.js 18+ and npm
- (Optional) Docker + Docker Compose, if you'd rather not install Node locally

## Running locally

Open two terminals — one for the API, one for the UI.

**1. Backend** (http://localhost:3001)

```bash
cd backend
npm install
npm run start        # or `npm run dev` to auto-restart on changes
```

This creates `backend/notes.db` automatically on first run, with two
sample notes already in it. No database setup required.

**2. Frontend** (http://localhost:5173)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. In development, Vite proxies any request to
`/api/*` through to the backend at `localhost:3001` (see
`frontend/vite.config.js`), so the two servers talk to each other
automatically — nothing else to configure.

## Running with Docker

```bash
docker compose up --build
```

- Frontend: http://localhost:8080
- Backend API: http://localhost:3001

The `frontend` container's nginx proxies `/api/*` to the `backend`
container, and notes are persisted in a named Docker volume
(`notes-data`) so they survive `docker compose down` / `up`.

## API reference

| Method | Route              | Description                     |
|--------|--------------------|----------------------------------|
| GET    | `/api/notes`       | List all notes                  |
| GET    | `/api/notes/:id`   | Get a single note               |
| POST   | `/api/notes`       | Create a note `{ title, content }` |
| PUT    | `/api/notes/:id`   | Update a note `{ title, content }` |
| DELETE | `/api/notes/:id`   | Delete a note                   |
| GET    | `/api/health`      | Health check                    |

`title` is required on create/update; the API returns `400` if it's
missing or blank.

## Features

- Create, view, edit, and delete notes (full CRUD)
- Delete requires confirmation via a modal dialog
- Client- and server-side validation (title can't be empty)
- Responsive masonry-style card grid (1 / 2 / 3 columns by viewport)
- Keyboard-accessible controls with visible focus states
- Respects `prefers-reduced-motion`

## Deployment

The frontend and backend are deployed separately since they're
independent services.

**Backend** — Railway or Render both support "deploy from GitHub repo,
detect Node, run `npm start`" out of the box.
1. Create a new service pointing at `backend/` as the root directory.
2. Set the start command to `npm start` (Railway/Render auto-detect this
   from `package.json`).
3. Note the public URL it gives you, e.g. `https://notes-api.up.railway.app`.

**Frontend** — Vercel or Netlify.
1. Create a new project pointing at `frontend/` as the root directory.
2. Build command: `npm run build`; output directory: `dist`.
3. Set an environment variable `VITE_API_URL` to your backend's full
   notes endpoint, e.g. `https://notes-api.up.railway.app/api/notes`
   (see `frontend/.env.example`). Without this, the app looks for the
   API on the same origin, which only works if you're serving both
   through one reverse proxy (as the Docker Compose setup does).
4. Redeploy after setting the env var.

## Development process (AI usage)

I used Claude as a pair-programmer throughout this task — mainly for
scaffolding boilerplate faster and for a second opinion on UI
decisions — then reviewed and adjusted everything by hand. A few
concrete examples:

**1. Scaffolding the Express + SQLite API**
- *Prompt:* "Set up a Node/Express REST API for CRUD on notes (title,
  content), using better-sqlite3, with validation and clear error
  responses."
- *AI output:* A working set of routes plus a `db.js` that opened the
  database and created the table on every request.
- *What I changed:* Moved schema creation into `db.js` so it runs once
  at startup instead of per-request, added a `getNoteOr404` helper to
  avoid repeating the same not-found check in three route handlers, and
  added a `DB_PATH` environment variable so the Docker volume mount
  could relocate the database file without touching code.
- *Why:* Running `CREATE TABLE IF NOT EXISTS` on every request was
  wasted work, and the volume path needed to be configurable for the
  container to persist data across restarts.

**2. Designing the note-card visual treatment**
- *Prompt:* "I don't want the generic AI-app look (cream background,
  terracotta accent, rounded cards). Suggest a distinctive visual
  identity for a notes app that fits an 'index card' metaphor."
- *AI output:* A palette (paper, ink, teal, amber) and the idea of a
  torn/perforated top edge on each card, done in pure CSS with a
  repeating radial-gradient mask rather than an image asset.
- *What I changed:* Kept the palette and the torn-edge idea, but scaled
  back the amount of motion it initially proposed (page-load stagger
  animations on every card) to just a hover shadow-lift, since the
  brief asked for functionality first and I didn't want animation for
  its own sake.
- *Why:* The extra entrance animations added complexity without making
  the CRUD flow easier to use, and they'd re-trigger jarringly every
  time the note list re-fetched after a save.

**3. Debugging the production API URL**
- *Prompt:* "If I deploy the Vue frontend and Express backend as two
  separate services, will `fetch('/api/notes')` still work?"
- *AI output:* Explained that a relative path only works if both are
  served from the same origin (e.g. behind one reverse proxy, as in the
  Docker Compose setup), and suggested reading an env variable at build
  time as a fallback.
- *What I changed:* Added `VITE_API_URL` support in `api.js` with the
  relative path as the default, so local dev and the Docker Compose
  setup need zero configuration, while a split cloud deployment just
  needs one environment variable set.
- *Why:* Wanted the simplest possible setup for local development and
  Docker, without silently breaking on a split deployment.

## Notes on scope

I kept the UI to a single page since the app only has one real view
(the note board). Timestamps are stored in UTC by SQLite's `datetime('now')`
and formatted client-side to the browser's locale.
