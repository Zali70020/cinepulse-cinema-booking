import { Film, Ticket, ShieldCheck, Database } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, dbMode, bookingCount }) {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="brand" onClick={() => setActiveTab('movies')} role="button" tabIndex={0}>
          <div className="brand-icon">
            <Film size={22} />
          </div>
          <div>
            <span className="brand-title">CinePulse</span>
            <span className="brand-sub">Cinema Ticket Booking</span>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Primary Navigation">
          <button
            className={`nav-btn ${activeTab === 'movies' ? 'active' : ''}`}
            onClick={() => setActiveTab('movies')}
          >
            <Film size={16} />
            Now Showing
          </button>
          <button
            className={`nav-btn ${activeTab === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            <Ticket size={16} />
            My Bookings
            {bookingCount > 0 && <span className="badge-pill">{bookingCount}</span>}
          </button>
          <button
            className={`nav-btn ${activeTab === 'admin' ? 'active' : ''}`}
            onClick={() => setActiveTab('admin')}
          >
            <ShieldCheck size={16} />
            Admin Panel
          </button>
        </nav>

        <div className="db-status" title="Active database engine">
          <Database size={14} />
          <span>{dbMode || 'Connecting...'}</span>
        </div>
      </div>
    </header>
  );
}
