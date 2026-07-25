// In development, Vite proxies /api to the backend (see vite.config.js).
// In production, point VITE_API_URL at your deployed backend, e.g.
// https://notes-api.up.railway.app/api/notes — see the README for details.
const BASE = import.meta.env.VITE_API_URL || '/api/notes';

async function handle(res) {
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data;
}

export const notesApi = {
  async list() {
    const res = await fetch(BASE);
    return handle(res);
  },
  async create(note) {
    const res = await fetch(BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(note),
    });
    return handle(res);
  },
  async update(id, note) {
    const res = await fetch(`${BASE}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(note),
    });
    return handle(res);
  },
  async remove(id) {
    const res = await fetch(`${BASE}/${id}`, { method: 'DELETE' });
    return handle(res);
  },
};
