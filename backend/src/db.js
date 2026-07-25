import Database from 'better-sqlite3';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// DB_PATH lets Docker point this at a mounted volume so data survives
// container restarts; defaults to a file alongside the project for
// plain `npm start` use.
const dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'notes.db');

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// Seed a couple of example notes on first run so the UI isn't empty.
const count = db.prepare('SELECT COUNT(*) AS c FROM notes').get().c;
if (count === 0) {
  const seed = db.prepare(
    'INSERT INTO notes (title, content) VALUES (?, ?)'
  );
  seed.run(
    'Welcome to Index Cards',
    'This is a sample note. Edit it, delete it, or add your own — everything is saved to a local SQLite database.'
  );
  seed.run(
    'Pre-task checklist',
    'Create, read, update and delete notes. Keep the UI responsive. Write a clear README.'
  );
}

export default db;
