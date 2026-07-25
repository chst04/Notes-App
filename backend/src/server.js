import express from 'express';
import cors from 'cors';
import db from './db.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// --- Helpers -----------------------------------------------------------

function getNoteOr404(id, res) {
  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(id);
  if (!note) {
    res.status(404).json({ error: `Note ${id} not found` });
    return null;
  }
  return note;
}

// --- Routes --------------------------------------------------------------

// Health check (handy for deployment platforms)
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// GET /api/notes - list all notes, most recently updated first
app.get('/api/notes', (_req, res) => {
  const notes = db
    .prepare('SELECT * FROM notes ORDER BY updated_at DESC')
    .all();
  res.json(notes);
});

// GET /api/notes/:id - fetch a single note
app.get('/api/notes/:id', (req, res) => {
  const note = getNoteOr404(req.params.id, res);
  if (note) res.json(note);
});

// POST /api/notes - create a note
app.post('/api/notes', (req, res) => {
  const { title, content = '' } = req.body ?? {};
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Title is required' });
  }

  const stmt = db.prepare(
    'INSERT INTO notes (title, content) VALUES (?, ?)'
  );
  const info = stmt.run(title.trim(), content);
  const note = db
    .prepare('SELECT * FROM notes WHERE id = ?')
    .get(info.lastInsertRowid);

  res.status(201).json(note);
});

// PUT /api/notes/:id - update a note
app.put('/api/notes/:id', (req, res) => {
  const existing = getNoteOr404(req.params.id, res);
  if (!existing) return;

  const { title, content } = req.body ?? {};
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Title is required' });
  }

  db.prepare(
    `UPDATE notes SET title = ?, content = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(title.trim(), content ?? '', req.params.id);

  const updated = db
    .prepare('SELECT * FROM notes WHERE id = ?')
    .get(req.params.id);
  res.json(updated);
});

// DELETE /api/notes/:id - delete a note
app.delete('/api/notes/:id', (req, res) => {
  const existing = getNoteOr404(req.params.id, res);
  if (!existing) return;

  db.prepare('DELETE FROM notes WHERE id = ?').run(req.params.id);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Notes API listening on http://localhost:${PORT}`);
});
