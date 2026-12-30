import { useState } from 'react';
import { Search, Pencil, Trash2, Check, X, Ticket } from 'lucide-react';
import { api } from '../api';

export default function BookingsView({ bookings, onRefresh, notify }) {
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    status: 'confirmed'
  });

  const filtered = bookings.filter((b) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      b.bookingCode.toLowerCase().includes(q) ||
      b.customerName.toLowerCase().includes(q) ||
      b.customerEmail.toLowerCase().includes(q) ||
      b.movieTitle.toLowerCase().includes(q)
    );
  });

  function startEdit(booking) {
    setEditingId(booking._id);
    setEditForm({
      customerName: booking.customerName,
      customerEmail: booking.customerEmail,
      customerPhone: booking.customerPhone,
      status: booking.status
    });
  }

  async function saveEdit(id) {
    try {
      await api.updateBooking(id, editForm);
      setEditingId(null);
      notify('Booking updated successfully', 'success');
      onRefresh();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  async function handleDelete(id, code) {
    try {
      await api.deleteBooking(id);
      notify(`Booking ${code} deleted and seats released`, 'success');
      onRefresh();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  return (
    <section className="page-section">
      <div className="section-header">
        <div>
          <h1>My Bookings</h1>
          <p className="muted">View, update customer details or status, and cancel/delete reservations (Read, Update, Delete CRUD).</p>
        </div>
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search by code, name, or movie..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <Ticket size={40} />
          <h3>No bookings found</h3>
          <p className="muted">Book seats from the Now Showing tab to see your tickets here.</p>
        </div>
      ) : (
        <div className="bookings-list">
          {filtered.map((b) => {
            const isEditing = editingId === b._id;
            return (
              <div key={b._id} className="booking-card">
                <div className="booking-card-top">
                  <div>
                    <span className="booking-code">{b.bookingCode}</span>
                    <h3>{b.movieTitle}</h3>
                    <p className="muted">{b.hall} • {b.showtime}</p>
                  </div>
                  <div className="booking-right">
                    <span className={`status-badge ${b.status}`}>{b.status}</span>
                    <div className="booking-price">Rs. {b.totalPrice.toLocaleString()}</div>
                  </div>
                </div>

                <div className="booking-seats-bar">
                  <strong>Seats:</strong> {b.seats.join(', ')}
                </div>

                {isEditing ? (
                  <div className="booking-edit-grid">
                    <input
                      type="text"
                      value={editForm.customerName}
                      onChange={(e) => setEditForm({ ...editForm, customerName: e.target.value })}
                      placeholder="Customer Name"
                    />
                    <input
                      type="email"
                      value={editForm.customerEmail}
                      onChange={(e) => setEditForm({ ...editForm, customerEmail: e.target.value })}
                      placeholder="Email"
                    />
                    <input
                      type="text"
                      value={editForm.customerPhone}
                      onChange={(e) => setEditForm({ ...editForm, customerPhone: e.target.value })}
                      placeholder="Phone"
                    />
                    <select
                      value={editForm.status}
                      onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                    >
                      <option value="confirmed">Confirmed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    <div className="edit-actions">
                      <button className="btn btn-primary btn-sm" onClick={() => saveEdit(b._id)}>
                        <Check size={14} /> Save
                      </button>
                      <button className="btn btn-ghost btn-sm" onClick={() => setEditingId(null)}>
                        <X size={14} /> Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="booking-card-footer">
                    <div className="customer-info">
                      <span>{b.customerName}</span> • <span>{b.customerEmail}</span> • <span>{b.customerPhone}</span>
                    </div>
                    <div className="card-actions">
                      <button className="btn btn-ghost btn-sm" onClick={() => startEdit(b)}>
                        <Pencil size={14} /> Edit
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(b._id, b.bookingCode)}>
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
