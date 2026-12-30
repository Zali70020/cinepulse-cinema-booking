import { Clock, Star, MapPin, Ticket } from 'lucide-react';

export default function MovieCard({ movie, onSelectMovie }) {
  return (
    <article className="movie-card">
      <div className="poster-wrap">
        <img
          src={movie.posterUrl || '/posters/default.svg'}
          alt={`${movie.title} poster`}
          className="poster-img"
          onError={(e) => {
            e.currentTarget.src = '/posters/default.svg';
          }}
        />
        <span className="genre-tag">{movie.genre}</span>
        <span className="rating-tag">
          <Star size={13} fill="currentColor" /> {Number(movie.rating).toFixed(1)}
        </span>
      </div>

      <div className="movie-body">
        <h3 className="movie-title">{movie.title}</h3>
        <p className="movie-meta">
          <span><Clock size={14} /> {movie.duration}</span>
          <span>• {movie.language}</span>
        </p>
        <p className="movie-hall">
          <MapPin size={14} /> {movie.hall}
        </p>
        <p className="movie-desc">{movie.description || 'Experience this feature film in crystal-clear digital projection.'}</p>

        <div className="showtime-chips">
          {(movie.showtimes || []).map((time) => (
            <button
              key={time}
              type="button"
              className="time-chip"
              onClick={() => onSelectMovie(movie, time)}
            >
              {time}
            </button>
          ))}
        </div>

        <div className="movie-footer">
          <div>
            <span className="price-label">Ticket Price</span>
            <div className="price-value">Rs. {movie.price.toLocaleString()}</div>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onSelectMovie(movie, movie.showtimes?.[0] || '06:00 PM')}
          >
            <Ticket size={16} /> Book Seats
          </button>
        </div>
      </div>
    </article>
  );
}
