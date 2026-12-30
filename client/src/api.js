const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getHealth: () => request('/health'),

  // Movies CRUD
  getMovies: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.genre && params.genre !== 'All') qs.set('genre', params.genre);
    const query = qs.toString();
    return request(`/movies${query ? `?${query}` : ''}`);
  },
  createMovie: (payload) =>
    request('/movies', { method: 'POST', body: JSON.stringify(payload) }),
  updateMovie: (id, payload) =>
    request(`/movies/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteMovie: (id) =>
    request(`/movies/${id}`, { method: 'DELETE' }),

  // Bookings CRUD
  getOccupiedSeats: (movieId, showtime) => {
    const qs = new URLSearchParams({ movieId, showtime });
    return request(`/bookings/occupied?${qs.toString()}`);
  },
  getBookings: (search = '') => {
    const qs = search ? `?search=${encodeURIComponent(search)}` : '';
    return request(`/bookings${qs}`);
  },
  createBooking: (payload) =>
    request('/bookings', { method: 'POST', body: JSON.stringify(payload) }),
  updateBooking: (id, payload) =>
    request(`/bookings/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteBooking: (id) =>
    request(`/bookings/${id}`, { method: 'DELETE' })
};
