const seedMovies = [
  {
    title: 'Interstellar Horizon',
    genre: 'Sci-Fi',
    duration: '2h 45m',
    rating: 9.1,
    language: 'English',
    posterUrl: '/posters/interstellar.svg',
    price: 1200,
    hall: 'IMAX Screen 1',
    showtimes: ['01:30 PM', '05:15 PM', '09:00 PM'],
    description: 'A deep-space crew crosses an unstable wormhole to locate a habitable world before Earth runs out of time.',
    featured: true
  },
  {
    title: 'Shadow Protocol',
    genre: 'Action',
    duration: '2h 12m',
    rating: 8.5,
    language: 'English',
    posterUrl: '/posters/shadow-protocol.svg',
    price: 1000,
    hall: 'Hall 2 (Dolby Atmos)',
    showtimes: ['12:45 PM', '04:30 PM', '08:15 PM', '11:00 PM'],
    description: 'When a covert satellite network is hijacked, an ex-operative has 12 hours to stop a global blackout.',
    featured: false
  },
  {
    title: 'Lahore Nights',
    genre: 'Drama',
    duration: '2h 05m',
    rating: 8.7,
    language: 'Urdu',
    posterUrl: '/posters/lahore-nights.svg',
    price: 850,
    hall: 'Hall 3 (Gold)',
    showtimes: ['02:00 PM', '05:45 PM', '09:30 PM'],
    description: 'Three childhood friends reunite in the walled city over one unforgettable weekend of music, memories, and second chances.',
    featured: false
  },
  {
    title: 'The Midnight Cipher',
    genre: 'Thriller',
    duration: '1h 58m',
    rating: 8.3,
    language: 'English',
    posterUrl: '/posters/midnight-cipher.svg',
    price: 950,
    hall: 'Hall 4',
    showtimes: ['03:00 PM', '06:45 PM', '10:15 PM'],
    description: 'A forensic cryptographer uncovers hidden clues inside an old cinema archive that point to an unsolved mystery.',
    featured: false
  },
  {
    title: 'Campus Chaos',
    genre: 'Comedy',
    duration: '1h 50m',
    rating: 8.0,
    language: 'Urdu / English',
    posterUrl: '/posters/campus-chaos.svg',
    price: 800,
    hall: 'Hall 2 (Dolby Atmos)',
    showtimes: ['01:00 PM', '04:00 PM', '07:15 PM'],
    description: 'Four engineering students accidentally launch a viral startup 48 hours before their final semester project defense.',
    featured: false
  },
  {
    title: 'Crimson Dune',
    genre: 'Action',
    duration: '2h 28m',
    rating: 8.8,
    language: 'English',
    posterUrl: '/posters/crimson-dune.svg',
    price: 1150,
    hall: 'IMAX Screen 1',
    showtimes: ['02:15 PM', '06:30 PM', '10:00 PM'],
    description: 'Across shifting desert citadels, rival sky-fleet captains clash over the last remaining oasis reactor.',
    featured: false
  }
];

module.exports = seedMovies;
