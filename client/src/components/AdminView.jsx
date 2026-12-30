import { useState } from 'react';
import { Plus, Pencil, Trash2, Film, Ticket, Coins, Users } from 'lucide-react';
import { api } from '../api';

const EMPTY_FORM = {
  title: '',
  genre: 'Action',
  duration: '2h 10m',
  rating: '8.5',
  language: 'English',
  price: '1000',
  hall: 'Hall 1 (Dolby Atmos)',
  showtimes: '02:00 PM, 06:00 PM, 09:30 PM',
  posterUrl: '/posters/default.svg',
  description: '',
  featured: false
};

export default function AdminView({ movies, bookings, onRefresh, notify }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');
  const totalRevenue = confirmedBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
  const totalSeatsSold = confirmedBookings.reduce((sum, b) => sum + (b.seats?.length || 0), 0);

  function startEdit(movie) {
    setEditingId(movie._id);
    setForm({
      title: movie.title,
      genre: movie.genre,
      duration: movie.duration,
      rating: String(movie.rating),
      language: movie.language,
      price: String(movie.price),
      hall: movie.hall,
      showtimes: (movie.showtimes || []).join(', '),
      posterUrl: movie.posterUrl || '/posters/default.svg',
      description: movie.description || '',
      featured: Boolean(movie.featured)
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      price: Number(form.price),
      rating: Number(form.rating),
      showtimes: form.showtimes.split(',').map((s) => s.trim()).filter(Boolean)
    };

    try {
      if (editingId) {
        await api.updateMovie(editingId, payload);
        notify('Movie updated successfully', 'success');
      } else {
        await api.createMovie(payload);
        notify('New movie added to Now Showing!', 'success');
      }
      resetForm();
      onRefresh();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id, title) {
    try {
      await api.deleteMovie(id);
      if (editingId === id) resetForm();
      notify(`Deleted "${title}"`, 'success');
      onRefresh();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  return (
    <section className="page-section">
      <div className="section-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="muted">Full Movies CRUD management & live cinema revenue analytics.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <Film size={22} />
          <div>
            <span>Total Movies</span>
            <strong>{movies.length}</strong>
          </div>
        </div>
        <div className="stat-card">
          <Ticket size={22} />
          <div>
            <span>Confirmed Bookings</span>
            <strong>{confirmedBookings.length}</strong>
          </div>
        </div>
        <div className="stat-card">
          <Users size={22} />
          <div>
            <span>Seats Sold</span>
            <strong>{totalSeatsSold}</strong>
          </div>
        </div>
        <div className="stat-card">
          <Coins size={22} />
          <div>
            <span>Total Revenue</span>
            <strong>Rs. {totalRevenue.toLocaleString()}</strong>
          </div>
        </div>
      </div>

      <div className="admin-grid">
        <form className="admin-form-card" onSubmit={handleSubmit}>
          <h2>{editingId ? 'Edit Movie' : 'Add New Movie'}</h2>

          <div className="form-group">
            <label>Movie Title</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Horizon Zero"
            />
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label>Genre</label>
              <select value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })}>
                <option>Action</option>
                <option>Sci-Fi</option>
                <option>Drama</option>
                <option>Thriller</option>
                <option>Comedy</option>
              </select>
            </div>
            <div className="form-group">
              <label>Duration</label>
              <input
                required
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="2h 15m"
              />
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label>Ticket Price (Rs.)</label>
              <input
                type="number"
                min="100"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Rating (0 - 10)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: e.target.value })}
              />
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label>Language</label>
              <input
                value={form.language}
                onChange={(e) => setForm({ ...form, language: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Hall</label>
              <input
                value={form.hall}
                onChange={(e) => setForm({ ...form, hall: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Showtimes (comma separated)</label>
            <input
              value={form.showtimes}
              onChange={(e) => setForm({ ...form, showtimes: e.target.value })}
              placeholder="02:00 PM, 06:00 PM, 09:30 PM"
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Short storyline..."
            />
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            />
            <span>Feature on Home Hero Banner</span>
          </label>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Plus size={16} /> {editingId ? 'Update Movie' : 'Add Movie'}
            </button>
            {editingId && (
              <button type="button" className="btn btn-ghost" onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        <div className="admin-table-card">
          <h2>Manage Movies ({movies.length})</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Movie</th>
                  <th>Hall</th>
                  <th>Price</th>
                  <th>Showtimes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {movies.map((m) => (
                  <tr key={m._id}>
                    <td>
                      <strong>{m.title}</strong>
                      <div className="table-sub">{m.genre} • {m.duration}</div>
                    </td>
                    <td>{m.hall}</td>
                    <td>Rs. {m.price.toLocaleString()}</td>
                    <td>{(m.showtimes || []).join(', ')}</td>
                    <td>
                      <div className="table-actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => startEdit(m)} title="Edit">
                          <Pencil size={14} />
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(m._id, m.title)} title="Delete">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
