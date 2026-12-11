import { useEffect, useState } from 'react';
import { Film, Building2, Ticket, Users, Trash2, Edit2 } from 'lucide-react';
import { adminService } from '../services/adminService';
import { movieService } from '../services/movieService';
import { theatreService } from '../services/theatreService';
import { showService } from '../services/showService';
import { bookingService } from '../services/bookingService';
import Loader from '../components/Loader';
import { formatDate, formatCurrency } from '../utils/formatters';

const EMPTY_MOVIE = {
  title: '',
  description: '',
  genre: '',
  language: 'English',
  duration: 120,
  releaseDate: '',
  posterUrl: '',
  rating: 0,
  cast: '',
  status: 'now_showing',
  isFeatured: false,
};

const MOVIE_LANGUAGES = ['Tamil', 'English', 'Hindi', 'Telugu', 'Malayalam', 'Kannada'];

const EMPTY_THEATRE = { name: '', location: '', address: '' };
const EMPTY_SCREEN = { theatre: '', screenName: '', rows: 6, seatsPerRow: 10 };
const EMPTY_SHOW = {
  movie: '',
  theatre: '',
  screen: '',
  showDate: '',
  startTime: '18:00',
  endTime: '20:30',
  ticketPrice: 200,
};

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('movies');
  const [stats, setStats] = useState({
    totalMovies: 0,
    totalTheatres: 0,
    totalBookings: 0,
    totalUsers: 0,
  });

  const [movies, setMovies] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [screens, setScreens] = useState([]);
  const [shows, setShows] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);

  const [movieForm, setMovieForm] = useState(EMPTY_MOVIE);
  const [editingMovieId, setEditingMovieId] = useState(null);

  const [theatreForm, setTheatreForm] = useState(EMPTY_THEATRE);
  const [editingTheatreId, setEditingTheatreId] = useState(null);

  const [screenForm, setScreenForm] = useState(EMPTY_SCREEN);
  const [showForm, setShowForm] = useState(EMPTY_SHOW);

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadAllData = async () => {
    try {
      const [statsData, moviesData, theatresData, screensData, showsData, bookingsData, usersData] =
        await Promise.all([
          adminService.getStats(),
          movieService.getAll(),
          theatreService.getAll(),
          adminService.getScreens(),
          showService.getAll(),
          bookingService.getAll(),
          adminService.getUsers(),
        ]);

      setStats(statsData);
      setMovies(moviesData);
      setTheatres(theatresData);
      setScreens(screensData);
      setShows(showsData);
      setBookings(bookingsData);
      setUsers(usersData);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const showFeedback = (msg) => {
    setMessage(msg);
    setError('');
    setTimeout(() => setMessage(''), 3000);
  };

  // --- Movie Handlers ---
  const handleMovieSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...movieForm,
        duration: Number(movieForm.duration),
        rating: Number(movieForm.rating),
        cast: movieForm.cast
          ? movieForm.cast.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
      };
      if (editingMovieId) {
        await movieService.update(editingMovieId, payload);
        showFeedback('Movie updated successfully.');
      } else {
        await movieService.create(payload);
        showFeedback('Movie added successfully.');
      }
      setMovieForm(EMPTY_MOVIE);
      setEditingMovieId(null);
      await loadAllData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save movie.');
    }
  };

  const handleEditMovie = (movie) => {
    setEditingMovieId(movie._id);
    setMovieForm({
      title: movie.title,
      description: movie.description,
      genre: movie.genre,
      language: movie.language,
      duration: movie.duration,
      releaseDate: movie.releaseDate ? movie.releaseDate.slice(0, 10) : '',
      posterUrl: movie.posterUrl,
      rating: movie.rating || 0,
      cast: (movie.cast || []).join(', '),
      status: movie.status,
      isFeatured: Boolean(movie.isFeatured),
    });
  };

  const handleDeleteMovie = async (id) => {
    try {
      await movieService.remove(id);
      showFeedback('Movie deleted.');
      await loadAllData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete movie.');
    }
  };

  // --- Theatre Handlers ---
  const handleTheatreSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingTheatreId) {
        await theatreService.update(editingTheatreId, theatreForm);
        showFeedback('Theatre updated.');
      } else {
        await theatreService.create(theatreForm);
        showFeedback('Theatre added.');
      }
      setTheatreForm(EMPTY_THEATRE);
      setEditingTheatreId(null);
      await loadAllData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save theatre.');
    }
  };

  const handleDeleteTheatre = async (id) => {
    try {
      await theatreService.remove(id);
      showFeedback('Theatre deleted.');
      await loadAllData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete theatre.');
    }
  };

  // --- Screen Handlers ---
  const handleScreenSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await adminService.createScreen({
        ...screenForm,
        rows: Number(screenForm.rows),
        seatsPerRow: Number(screenForm.seatsPerRow),
      });
      setScreenForm(EMPTY_SCREEN);
      showFeedback('Screen added.');
      await loadAllData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add screen.');
    }
  };

  const handleDeleteScreen = async (id) => {
    try {
      await adminService.deleteScreen(id);
      showFeedback('Screen deleted.');
      await loadAllData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete screen.');
    }
  };

  // --- Show Handlers ---
  const handleShowSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await showService.create({
        ...showForm,
        ticketPrice: Number(showForm.ticketPrice),
      });
      setShowForm(EMPTY_SHOW);
      showFeedback('Showtime scheduled.');
      await loadAllData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create show.');
    }
  };

  const handleDeleteShow = async (id) => {
    try {
      await showService.remove(id);
      showFeedback('Show deleted.');
      await loadAllData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete show.');
    }
  };

  if (loading) return <Loader text="Loading admin dashboard..." />;

  const availableScreensForShow = screens.filter(
    (s) => !showForm.theatre || String(s.theatre?._id || s.theatre) === showForm.theatre
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
        <p className="text-sm text-zinc-400">Manage movies, theatres, screens, showtimes, and bookings</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 flex items-center gap-3">
          <Film className="w-7 h-7 text-red-500" />
          <div>
            <p className="text-xs text-zinc-400">Total Movies</p>
            <p className="text-xl font-bold text-white">{stats.totalMovies}</p>
          </div>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 flex items-center gap-3">
          <Building2 className="w-7 h-7 text-red-500" />
          <div>
            <p className="text-xs text-zinc-400">Total Theatres</p>
            <p className="text-xl font-bold text-white">{stats.totalTheatres}</p>
          </div>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 flex items-center gap-3">
          <Ticket className="w-7 h-7 text-red-500" />
          <div>
            <p className="text-xs text-zinc-400">Total Bookings</p>
            <p className="text-xl font-bold text-white">{stats.totalBookings}</p>
          </div>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 flex items-center gap-3">
          <Users className="w-7 h-7 text-red-500" />
          <div>
            <p className="text-xs text-zinc-400">Total Users</p>
            <p className="text-xl font-bold text-white">{stats.totalUsers}</p>
          </div>
        </div>
      </div>

      {message && (
        <div className="p-3 bg-emerald-950/60 border border-emerald-800 rounded text-sm text-emerald-300">
          {message}
        </div>
      )}
      {error && (
        <div className="p-3 bg-red-950/60 border border-red-800 rounded text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-3">
        {[
          { key: 'movies', label: 'Movies' },
          { key: 'theatres', label: 'Theatres & Screens' },
          { key: 'shows', label: 'Shows' },
          { key: 'bookings', label: 'Bookings' },
          { key: 'users', label: 'Users' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded text-sm font-medium cursor-pointer transition-colors ${
              activeTab === tab.key
                ? 'bg-red-600 text-white'
                : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* MOVIES TAB */}
      {activeTab === 'movies' && (
        <div className="space-y-6">
          <form
            onSubmit={handleMovieSubmit}
            className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 space-y-4"
          >
            <h2 className="text-lg font-semibold text-white">
              {editingMovieId ? 'Update Movie' : 'Add New Movie'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Title"
                value={movieForm.title}
                onChange={(e) => setMovieForm({ ...movieForm, title: e.target.value })}
                className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="Genre (e.g. Action)"
                value={movieForm.genre}
                onChange={(e) => setMovieForm({ ...movieForm, genre: e.target.value })}
                className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
              />
              <select
                required
                aria-label="Language"
                value={MOVIE_LANGUAGES.includes(movieForm.language) ? movieForm.language : ''}
                onChange={(e) => setMovieForm({ ...movieForm, language: e.target.value })}
                className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
              >
                <option value="" disabled>Select language</option>
                {MOVIE_LANGUAGES.map((language) => (
                  <option key={language} value={language}>{language}</option>
                ))}
              </select>
              <input
                type="number"
                required
                placeholder="Duration (mins)"
                value={movieForm.duration}
                onChange={(e) => setMovieForm({ ...movieForm, duration: e.target.value })}
                className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
              />
              <input
                type="date"
                required
                value={movieForm.releaseDate}
                onChange={(e) => setMovieForm({ ...movieForm, releaseDate: e.target.value })}
                className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
              />
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                placeholder="Rating (0-10)"
                value={movieForm.rating}
                onChange={(e) => setMovieForm({ ...movieForm, rating: e.target.value })}
                className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
              />
              <input
                type="url"
                required
                placeholder="Poster URL"
                value={movieForm.posterUrl}
                onChange={(e) => setMovieForm({ ...movieForm, posterUrl: e.target.value })}
                className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white md:col-span-2"
              />
              <select
                value={movieForm.status}
                onChange={(e) => setMovieForm({ ...movieForm, status: e.target.value })}
                className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
              >
                <option value="now_showing">Now Showing</option>
                <option value="upcoming">Upcoming</option>
              </select>
            </div>
            <input
              type="text"
              placeholder="Cast (comma separated, e.g. Actor 1, Actor 2)"
              value={movieForm.cast}
              onChange={(e) => setMovieForm({ ...movieForm, cast: e.target.value })}
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
            />
            <textarea
              required
              rows={2}
              placeholder="Movie description..."
              value={movieForm.description}
              onChange={(e) => setMovieForm({ ...movieForm, description: e.target.value })}
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
            />
            <label className="flex items-center gap-2 text-sm text-zinc-300">
              <input
                type="checkbox"
                checked={movieForm.isFeatured}
                onChange={(e) => setMovieForm({ ...movieForm, isFeatured: e.target.checked })}
              />
              Featured on Home Page
            </label>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded cursor-pointer"
              >
                {editingMovieId ? 'Save Changes' : 'Add Movie'}
              </button>
              {editingMovieId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingMovieId(null);
                    setMovieForm(EMPTY_MOVIE);
                  }}
                  className="px-4 py-2 bg-zinc-800 text-zinc-300 text-sm rounded cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-950 text-zinc-400 text-xs uppercase">
                <tr>
                  <th className="p-3">Title</th>
                  <th className="p-3">Genre</th>
                  <th className="p-3">Language</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {movies.map((m) => (
                  <tr key={m._id}>
                    <td className="p-3 font-medium text-white">{m.title}</td>
                    <td className="p-3 text-zinc-300">{m.genre}</td>
                    <td className="p-3 text-zinc-300">{m.language}</td>
                    <td className="p-3 text-zinc-300">{m.status}</td>
                    <td className="p-3 flex gap-2">
                      <button
                        onClick={() => handleEditMovie(m)}
                        className="p-1.5 bg-zinc-800 hover:bg-zinc-700 rounded text-zinc-200 cursor-pointer"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteMovie(m._id)}
                        className="p-1.5 bg-red-950 hover:bg-red-900 rounded text-red-400 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* THEATRES & SCREENS TAB */}
      {activeTab === 'theatres' && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <form
              onSubmit={handleTheatreSubmit}
              className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 space-y-3"
            >
              <h2 className="text-lg font-semibold text-white">
                {editingTheatreId ? 'Update Theatre' : 'Add Theatre'}
              </h2>
              <input
                type="text"
                required
                placeholder="Theatre Name"
                value={theatreForm.name}
                onChange={(e) => setTheatreForm({ ...theatreForm, name: e.target.value })}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="Location (e.g. Downtown)"
                value={theatreForm.location}
                onChange={(e) => setTheatreForm({ ...theatreForm, location: e.target.value })}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="Full Address"
                value={theatreForm.address}
                onChange={(e) => setTheatreForm({ ...theatreForm, address: e.target.value })}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
              />
              <button
                type="submit"
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded cursor-pointer"
              >
                {editingTheatreId ? 'Save Theatre' : 'Add Theatre'}
              </button>
            </form>

            <form
              onSubmit={handleScreenSubmit}
              className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 space-y-3"
            >
              <h2 className="text-lg font-semibold text-white">Add Screen to Theatre</h2>
              <select
                required
                value={screenForm.theatre}
                onChange={(e) => setScreenForm({ ...screenForm, theatre: e.target.value })}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
              >
                <option value="">Select Theatre</option>
                {theatres.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name} ({t.location})
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Screen Name (e.g. Screen 1)"
                value={screenForm.screenName}
                onChange={(e) => setScreenForm({ ...screenForm, screenName: e.target.value })}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min="1"
                  max="15"
                  required
                  placeholder="Rows"
                  value={screenForm.rows}
                  onChange={(e) => setScreenForm({ ...screenForm, rows: e.target.value })}
                  className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
                />
                <input
                  type="number"
                  min="1"
                  max="20"
                  required
                  placeholder="Seats per Row"
                  value={screenForm.seatsPerRow}
                  onChange={(e) => setScreenForm({ ...screenForm, seatsPerRow: e.target.value })}
                  className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded cursor-pointer"
              >
                Add Screen
              </button>
            </form>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-950 text-zinc-400 text-xs uppercase">
                <tr>
                  <th className="p-3">Theatre</th>
                  <th className="p-3">Location</th>
                  <th className="p-3">Address</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {theatres.map((t) => (
                  <tr key={t._id}>
                    <td className="p-3 font-medium text-white">{t.name}</td>
                    <td className="p-3 text-zinc-300">{t.location}</td>
                    <td className="p-3 text-zinc-400">{t.address}</td>
                    <td className="p-3 flex gap-2">
                      <button
                        onClick={() => {
                          setEditingTheatreId(t._id);
                          setTheatreForm({ name: t.name, location: t.location, address: t.address });
                        }}
                        className="p-1.5 bg-zinc-800 hover:bg-zinc-700 rounded text-zinc-200 cursor-pointer"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteTheatre(t._id)}
                        className="p-1.5 bg-red-950 hover:bg-red-900 rounded text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-950 text-zinc-400 text-xs uppercase">
                <tr>
                  <th className="p-3">Screen</th>
                  <th className="p-3">Theatre</th>
                  <th className="p-3">Total Seats</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {screens.map((s) => (
                  <tr key={s._id}>
                    <td className="p-3 font-medium text-white">{s.screenName}</td>
                    <td className="p-3 text-zinc-300">{s.theatre?.name}</td>
                    <td className="p-3 text-zinc-300">{s.totalSeats}</td>
                    <td className="p-3">
                      <button
                        onClick={() => handleDeleteScreen(s._id)}
                        className="p-1.5 bg-red-950 hover:bg-red-900 rounded text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SHOWS TAB */}
      {activeTab === 'shows' && (
        <div className="space-y-6">
          <form
            onSubmit={handleShowSubmit}
            className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 space-y-4"
          >
            <h2 className="text-lg font-semibold text-white">Schedule New Show</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <select
                required
                value={showForm.movie}
                onChange={(e) => setShowForm({ ...showForm, movie: e.target.value })}
                className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
              >
                <option value="">Select Movie</option>
                {movies.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.title}
                  </option>
                ))}
              </select>

              <select
                required
                value={showForm.theatre}
                onChange={(e) =>
                  setShowForm({ ...showForm, theatre: e.target.value, screen: '' })
                }
                className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
              >
                <option value="">Select Theatre</option>
                {theatres.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name}
                  </option>
                ))}
              </select>

              <select
                required
                value={showForm.screen}
                onChange={(e) => setShowForm({ ...showForm, screen: e.target.value })}
                className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
              >
                <option value="">Select Screen</option>
                {availableScreensForShow.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.screenName} ({s.totalSeats} seats)
                  </option>
                ))}
              </select>

              <input
                type="date"
                required
                value={showForm.showDate}
                onChange={(e) => setShowForm({ ...showForm, showDate: e.target.value })}
                className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
              />
              <input
                type="time"
                required
                value={showForm.startTime}
                onChange={(e) => setShowForm({ ...showForm, startTime: e.target.value })}
                className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
              />
              <input
                type="time"
                required
                value={showForm.endTime}
                onChange={(e) => setShowForm({ ...showForm, endTime: e.target.value })}
                className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
              />
              <input
                type="number"
                min="1"
                required
                placeholder="Base Ticket Price"
                value={showForm.ticketPrice}
                onChange={(e) => setShowForm({ ...showForm, ticketPrice: e.target.value })}
                className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded cursor-pointer"
            >
              Add Showtime
            </button>
          </form>

          <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-950 text-zinc-400 text-xs uppercase">
                <tr>
                  <th className="p-3">Movie</th>
                  <th className="p-3">Theatre & Screen</th>
                  <th className="p-3">Date & Time</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Booked</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {shows.map((s) => (
                  <tr key={s._id}>
                    <td className="p-3 font-medium text-white">{s.movie?.title}</td>
                    <td className="p-3 text-zinc-300">
                      {s.theatre?.name} &bull; {s.screen?.screenName}
                    </td>
                    <td className="p-3 text-zinc-300">
                      {formatDate(s.showDate)} ({s.startTime})
                    </td>
                    <td className="p-3 text-zinc-300">{formatCurrency(s.ticketPrice)}</td>
                    <td className="p-3 text-zinc-400">{s.bookedSeats?.length || 0}</td>
                    <td className="p-3">
                      <button
                        onClick={() => handleDeleteShow(s._id)}
                        className="p-1.5 bg-red-950 hover:bg-red-900 rounded text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* BOOKINGS TAB */}
      {activeTab === 'bookings' && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-950 text-zinc-400 text-xs uppercase">
              <tr>
                <th className="p-3">Reference</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Movie</th>
                <th className="p-3">Seats</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td className="p-3 font-mono text-xs text-zinc-200">{b.bookingReference}</td>
                  <td className="p-3 text-zinc-300">{b.user?.name || b.user?.email}</td>
                  <td className="p-3 text-white">{b.show?.movie?.title}</td>
                  <td className="p-3 text-zinc-300">{b.selectedSeats?.join(', ')}</td>
                  <td className="p-3 text-zinc-200">{formatCurrency(b.totalAmount)}</td>
                  <td className="p-3">
                    <span
                      className={`text-xs uppercase px-2 py-0.5 rounded ${
                        b.bookingStatus === 'confirmed'
                          ? 'bg-emerald-950 text-emerald-400'
                          : 'bg-red-950 text-red-400'
                      }`}
                    >
                      {b.bookingStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* USERS TAB */}
      {activeTab === 'users' && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-950 text-zinc-400 text-xs uppercase">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Phone</th>
                <th className="p-3">Role</th>
                <th className="p-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="p-3 font-medium text-white">{u.name}</td>
                  <td className="p-3 text-zinc-300">{u.email}</td>
                  <td className="p-3 text-zinc-300">{u.phone}</td>
                  <td className="p-3 uppercase text-xs text-red-400">{u.role}</td>
                  <td className="p-3 text-zinc-400">{formatDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

