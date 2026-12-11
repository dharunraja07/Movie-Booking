import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Calendar, Clock } from 'lucide-react';
import { movieService } from '../services/movieService';
import { showService } from '../services/showService';
import Loader from '../components/Loader';
import { formatDate, formatCurrency } from '../utils/formatters';

export default function TheatreSelectionPage() {
  const { id: movieId } = useParams();
  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [movieData, showsData] = await Promise.all([
          movieService.getById(movieId),
          showService.getAll({ movie: movieId }),
        ]);
        setMovie(movieData);
        setShows(showsData);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load theatres and showtimes.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [movieId]);

  const availableDates = useMemo(() => {
    const unique = new Set(
      shows.map((s) => new Date(s.showDate).toISOString().slice(0, 10))
    );
    return [...unique].sort();
  }, [shows]);

  const groupedByTheatre = useMemo(() => {
    const filtered = selectedDate
      ? shows.filter((s) => new Date(s.showDate).toISOString().slice(0, 10) === selectedDate)
      : shows;

    const map = new Map();
    for (const show of filtered) {
      const theatreId = show.theatre?._id;
      if (!theatreId) continue;
      if (!map.has(theatreId)) {
        map.set(theatreId, {
          theatre: show.theatre,
          shows: [],
        });
      }
      map.get(theatreId).shows.push(show);
    }
    return [...map.values()];
  }, [shows, selectedDate]);

  if (loading) return <Loader text="Loading theatres and showtimes..." />;
  if (error) {
    return (
      <div className="p-4 bg-red-950/50 border border-red-800 rounded text-sm text-red-300">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
        <div>
          <p className="text-xs text-red-500 uppercase font-semibold">Select Theatre & Showtime</p>
          <h1 className="text-2xl font-bold text-white">{movie?.title}</h1>
          <p className="text-sm text-zinc-400">
            {movie?.genre} &bull; {movie?.language}
          </p>
        </div>
        <Link
          to={`/movies/${movieId}`}
          className="text-sm text-zinc-400 hover:text-white underline"
        >
          Back to Movie Details
        </Link>
      </div>

      {/* Date Filter */}
      {availableDates.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-zinc-400 flex items-center gap-1 mr-2">
            <Calendar className="w-4 h-4" />
            Filter Date:
          </span>
          <button
            onClick={() => setSelectedDate('')}
            className={`px-3 py-1.5 rounded text-xs font-medium cursor-pointer transition-colors ${
              selectedDate === ''
                ? 'bg-red-600 text-white'
                : 'bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-zinc-700'
            }`}
          >
            All Dates
          </button>
          {availableDates.map((dateStr) => (
            <button
              key={dateStr}
              onClick={() => setSelectedDate(dateStr)}
              className={`px-3 py-1.5 rounded text-xs font-medium cursor-pointer transition-colors ${
                selectedDate === dateStr
                  ? 'bg-red-600 text-white'
                  : 'bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-zinc-700'
              }`}
            >
              {formatDate(dateStr)}
            </button>
          ))}
        </div>
      )}

      {/* Theatre List */}
      {groupedByTheatre.length === 0 ? (
        <div className="p-8 text-center bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-zinc-400">
          No theatres or showtimes available for this selection.
        </div>
      ) : (
        <div className="space-y-4">
          {groupedByTheatre.map(({ theatre, shows: theatreShows }) => (
            <div
              key={theatre._id}
              className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 space-y-4"
            >
              <div>
                <h2 className="text-lg font-semibold text-white">{theatre.name}</h2>
                <p className="text-xs text-zinc-400 flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-red-500" />
                  {theatre.location} — {theatre.address}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {theatreShows.map((show) => (
                  <Link
                    key={show._id}
                    to={`/shows/${show._id}/seats`}
                    className="p-3 bg-zinc-950 border border-zinc-800 hover:border-red-600 rounded flex items-center justify-between transition-colors"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-white flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-red-500" />
                        {show.startTime}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {formatDate(show.showDate)} &bull; {show.screen?.screenName}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-semibold text-red-400">
                        {formatCurrency(show.ticketPrice)}
                      </span>
                      <p className="text-[11px] text-zinc-500">Base Price</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

