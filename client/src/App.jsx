import { useCallback, useEffect, useState } from 'react';
import { Search, Sparkles, Ticket } from 'lucide-react';
import { api } from './api';
import Navbar from './components/Navbar';
import MovieCard from './components/MovieCard';
import SeatBookingModal from './components/SeatBookingModal';
import BookingsView from './components/BookingsView';
import AdminView from './components/AdminView';

const GENRES = ['All', 'Action', 'Sci-Fi', 'Drama', 'Thriller', 'Comedy'];

export default function App() {
  const [activeTab, setActiveTab] = useState('movies');
  const [movies, setMovies] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [dbMode, setDbMode] = useState('');
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('All');
  const [loading, setLoading] = useState(true);
  const [bookingModal, setBookingModal] = useState(null);
  const [toast, setToast] = useState(null);

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const [health, moviesData, bookingsData] = await Promise.all([
        api.getHealth(),
        api.getMovies(),
        api.getBookings()
      ]);
      setDbMode(health.database);
      setMovies(moviesData);
      setBookings(bookingsData);
    } catch (err) {
      notify(`Backend connection error: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const filteredMovies = movies.filter((m) => {
    const matchGenre = genre === 'All' || m.genre.toLowerCase() === genre.toLowerCase();
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      m.title.toLowerCase().includes(q) ||
      m.genre.toLowerCase().includes(q) ||
      m.language.toLowerCase().includes(q);
    return matchGenre && matchSearch;
  });

  const featuredMovie = movies.find((m) => m.featured) || movies[0];

  return (
    <div className="app-shell">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        dbMode={dbMode}
        bookingCount={bookings.length}
      />

      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.message}
        </div>
      )}

      <main className="container main-content">
        {loading ? (
          <div className="loading-box">Loading CinePulse Cinema...</div>
        ) : activeTab === 'movies' ? (
          <>
            {featuredMovie && (
              <section className="hero-banner">
                <div className="hero-copy">
                  <span className="hero-pill">
                    <Sparkles size={14} /> Featured Screening
                  </span>
                  <h1>{featuredMovie.title}</h1>
                  <p>{featuredMovie.description}</p>
                  <div className="hero-meta">
                    <span>{featuredMovie.genre}</span>
                    <span>• {featuredMovie.duration}</span>
                    <span>• {featuredMovie.hall}</span>
                    <span>• Rs. {featuredMovie.price.toLocaleString()}</span>
                  </div>
                  <button
                    className="btn btn-primary btn-lg"
                    onClick={() =>
                      setBookingModal({
                        movie: featuredMovie,
                        showtime: featuredMovie.showtimes?.[0] || '06:00 PM'
                      })
                    }
                  >
                    <Ticket size={18} /> Book Tickets Now
                  </button>
                </div>
                <img
                  src={featuredMovie.posterUrl || '/posters/default.svg'}
                  alt={featuredMovie.title}
                  className="hero-poster"
                />
              </section>
            )}

            <section className="controls-bar">
              <div className="genre-pills">
                {GENRES.map((g) => (
                  <button
                    key={g}
                    className={`genre-pill ${genre === g ? 'active' : ''}`}
                    onClick={() => setGenre(g)}
                  >
                    {g}
                  </button>
                ))}
              </div>
              <div className="search-box">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Search movies..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </section>

            {filteredMovies.length === 0 ? (
              <div className="empty-state">
                <h3>No movies match your filter</h3>
                <p className="muted">Try another genre or clear your search query.</p>
              </div>
            ) : (
              <section className="movies-grid">
                {filteredMovies.map((movie) => (
                  <MovieCard
                    key={movie._id}
                    movie={movie}
                    onSelectMovie={(m, showtime) => setBookingModal({ movie: m, showtime })}
                  />
                ))}
              </section>
            )}
          </>
        ) : activeTab === 'bookings' ? (
          <BookingsView bookings={bookings} onRefresh={loadAll} notify={notify} />
        ) : (
          <AdminView movies={movies} bookings={bookings} onRefresh={loadAll} notify={notify} />
        )}
      </main>

      {bookingModal && (
        <SeatBookingModal
          movie={bookingModal.movie}
          initialShowtime={bookingModal.showtime}
          onClose={() => setBookingModal(null)}
          onBookingCreated={loadAll}
          notify={notify}
        />
      )}
    </div>
  );
}
