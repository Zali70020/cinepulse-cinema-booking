import { useEffect, useState } from 'react';
import { X, CheckCircle2, Armchair, CalendarClock } from 'lucide-react';
import { api } from '../api';

const ROWS = ['A', 'B', 'C', 'D', 'E', 'F'];
const COLS = [1, 2, 3, 4, 5, 6, 7, 8];

export default function SeatBookingModal({ movie, initialShowtime, onClose, onBookingCreated, notify }) {
  const [showtime, setShowtime] = useState(initialShowtime || movie.showtimes?.[0] || '06:00 PM');
  const [occupiedSeats, setOccupiedSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loadingSeats, setLoadingSeats] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedTicket, setConfirmedTicket] = useState(null);

  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: ''
  });

  useEffect(() => {
    let cancelled = false;
    async function fetchOccupied() {
      setLoadingSeats(true);
      try {
        const res = await api.getOccupiedSeats(movie._id, showtime);
        if (!cancelled) {
          setOccupiedSeats(res.seats || []);
          setSelectedSeats((prev) => prev.filter((s) => !(res.seats || []).includes(s)));
        }
      } catch (err) {
        if (!cancelled) notify(err.message, 'error');
      } finally {
        if (!cancelled) setLoadingSeats(false);
      }
    }
    fetchOccupied();
    return () => {
      cancelled = true;
    };
  }, [movie._id, showtime, notify]);

  function toggleSeat(seatId) {
    if (occupiedSeats.includes(seatId)) return;
    setSelectedSeats((prev) =>
      prev.includes(seatId) ? prev.filter((s) => s !== seatId) : [...prev, seatId]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (selectedSeats.length === 0) {
      notify('Please select at least one seat first.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const booking = await api.createBooking({
        movieId: movie._id,
        showtime,
        seats: selectedSeats,
        ...form
      });
      setConfirmedTicket(booking);
      notify(`Booking confirmed! Code: ${booking.bookingCode}`, 'success');
      onBookingCreated();
    } catch (err) {
      notify(err.message, 'error');
      const res = await api.getOccupiedSeats(movie._id, showtime).catch(() => ({ seats: [] }));
      setOccupiedSeats(res.seats || []);
    } finally {
      setSubmitting(false);
    }
  }

  const totalAmount = selectedSeats.length * movie.price;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close modal">
          <X size={20} />
        </button>

        {confirmedTicket ? (
          <div className="ticket-confirmation">
            <div className="ticket-icon">
              <CheckCircle2 size={46} />
            </div>
            <h2>Booking Confirmed!</h2>
            <p className="muted">Show this E-Ticket code at the cinema counter.</p>

            <div className="eticket-card">
              <div className="eticket-code">{confirmedTicket.bookingCode}</div>
              <div className="eticket-grid">
                <div><span>Movie</span><strong>{confirmedTicket.movieTitle}</strong></div>
                <div><span>Showtime</span><strong>{confirmedTicket.showtime}</strong></div>
                <div><span>Hall</span><strong>{confirmedTicket.hall}</strong></div>
                <div><span>Seats</span><strong>{confirmedTicket.seats.join(', ')}</strong></div>
                <div><span>Customer</span><strong>{confirmedTicket.customerName}</strong></div>
                <div><span>Total Paid</span><strong>Rs. {confirmedTicket.totalPrice.toLocaleString()}</strong></div>
              </div>
            </div>

            <div className="ticket-actions">
              <button className="btn btn-primary" onClick={onClose}>Done</button>
            </div>
          </div>
        ) : (
          <div className="booking-modal-grid">
            <div className="seat-section">
              <div className="modal-header-info">
                <h2>{movie.title}</h2>
                <p className="muted">{movie.hall} • Rs. {movie.price.toLocaleString()} / seat</p>
              </div>

              <div className="showtime-selector">
                <span className="label-inline"><CalendarClock size={15} /> Showtime:</span>
                <div className="time-pills">
                  {(movie.showtimes || []).map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`time-chip ${showtime === t ? 'active' : ''}`}
                      onClick={() => setShowtime(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="cinema-screen">SCREEN THIS WAY</div>

              {loadingSeats ? (
                <div className="seat-loading">Loading seat map...</div>
              ) : (
                <div className="seat-map">
                  {ROWS.map((row) => (
                    <div key={row} className="seat-row">
                      <span className="row-label">{row}</span>
                      <div className="seat-row-cells">
                        {COLS.map((col) => {
                          const seatId = `${row}${col}`;
                          const isBooked = occupiedSeats.includes(seatId);
                          const isSelected = selectedSeats.includes(seatId);
                          return (
                            <button
                              key={seatId}
                              type="button"
                              disabled={isBooked}
                              onClick={() => toggleSeat(seatId)}
                              className={`seat-btn ${isBooked ? 'booked' : isSelected ? 'selected' : 'available'} ${col === 4 ? 'aisle-gap' : ''}`}
                              title={isBooked ? `${seatId} (Booked)` : `${seatId} (Available)`}
                            >
                              <Armchair size={14} />
                              <span>{seatId}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="seat-legend">
                <span><i className="legend-box available" /> Available</span>
                <span><i className="legend-box selected" /> Selected</span>
                <span><i className="legend-box booked" /> Booked</span>
              </div>
            </div>

            <form className="checkout-section" onSubmit={handleSubmit}>
              <h3>Booking Summary</h3>
              <div className="summary-box">
                <div className="summary-row">
                  <span>Showtime</span>
                  <strong>{showtime}</strong>
                </div>
                <div className="summary-row">
                  <span>Selected Seats ({selectedSeats.length})</span>
                  <strong>{selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None'}</strong>
                </div>
                <div className="summary-row total">
                  <span>Total Amount</span>
                  <strong>Rs. {totalAmount.toLocaleString()}</strong>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="customerName">Full Name</label>
                <input
                  id="customerName"
                  type="text"
                  required
                  placeholder="e.g. Zain Ali"
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="customerEmail">Email Address</label>
                <input
                  id="customerEmail"
                  type="email"
                  required
                  placeholder="zain@example.com"
                  value={form.customerEmail}
                  onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="customerPhone">Phone Number</label>
                <input
                  id="customerPhone"
                  type="tel"
                  required
                  placeholder="0300-1234567"
                  value={form.customerPhone}
                  onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-full"
                disabled={submitting || selectedSeats.length === 0}
              >
                {submitting ? 'Confirming...' : `Confirm Booking • Rs. ${totalAmount.toLocaleString()}`}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
