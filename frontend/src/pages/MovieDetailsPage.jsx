import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Clock, Star, MapPin, Users } from 'lucide-react';
import { movieService } from '../services/movieService';
import { showService } from '../services/showService';
import Loader from '../components/Loader';
import { formatDate, formatDuration, formatCurrency } from '../utils/formatters';

export default function MovieDetailsPage() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const [movieData, showsData] = await Promise.all([
          movieService.getById(id),
          showService.getAll({ movie: id }),
        ]);
        setMovie(movieData);
        setShows(showsData);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load movie details.');
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  if (loading) return <Loader text="Loading movie details..." />;
  if (error) {
    return (
      <div className="p-4 bg-red-950/50 border border-red-800 rounded text-sm text-red-300">
        {error}
      </div>
    );
  }
  if (!movie) return null;

  return (
    <div className="space-y-8">
      {/* Movie Overview */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden grid md:grid-cols-3">
        <div className="bg-zinc-800">
          <img
            src={movie.posterUrl}
            alt={movie.title}
            className="w-full h-full object-cover max-h-[420px]"
          />
        </div>

        <div className="md:col-span-2 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-2xl md:text-3xl font-bold text-white">{movie.title}</h1>
            <span className="px-2.5 py-1 text-xs rounded bg-zinc-800 text-zinc-300 uppercase">
              {movie.status === 'now_showing' ? 'Now Showing' : 'Upcoming'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-400">
            <span>{movie.genre}</span>
            <span>&bull;</span>
            <span>{movie.language}</span>
            <span>&bull;</span>
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {formatDuration(movie.duration)}
            </span>
            <span>&bull;</span>
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {formatDate(movie.releaseDate)}
            </span>
            {movie.rating > 0 && (
              <>
                <span>&bull;</span>
                <span className="flex items-center gap-1 text-amber-400">
                  <Star className="w-4 h-4 fill-amber-400" />
                  {movie.rating}/10
                </span>
              </>
            )}
          </div>

          <p className="text-sm text-zinc-300 leading-relaxed">{movie.description}</p>

          {movie.cast && movie.cast.length > 0 && (
            <div className="pt-2">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-400 flex items-center gap-1.5 mb-2">
                <Users className="w-4 h-4" />
                Cast
              </h2>
              <div className="flex flex-wrap gap-2">
                {movie.cast.map((actor) => (
                  <span
                    key={actor}
                    className="px-2.5 py-1 bg-zinc-950 border border-zinc-800 rounded text-xs text-zinc-300"
                  >
                    {actor}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="pt-3">
            <Link
              to={`/movies/${movie._id}/theatres`}
              className="inline-block px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded transition-colors"
            >
              Book Tickets
            </Link>
          </div>
        </div>
      </div>

      {/* Available Shows Preview */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-white">Available Showtimes</h2>
        {shows.length === 0 ? (
          <div className="p-6 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-zinc-400">
            No showtimes scheduled for this movie yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {shows.map((show) => (
              <div
                key={show._id}
                className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 flex items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="font-semibold text-white">{show.theatre?.name}</p>
                  <p className="text-xs text-zinc-400 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {show.theatre?.location} &bull; {show.screen?.screenName}
                  </p>
                  <p className="text-xs text-zinc-300">
                    {formatDate(show.showDate)} &bull; {show.startTime} - {show.endTime}
                  </p>
                </div>

                <div className="text-right space-y-2">
                  <p className="text-sm font-semibold text-white">
                    {formatCurrency(show.ticketPrice)}
                  </p>
                  <Link
                    to={`/shows/${show._id}/seats`}
                    className="inline-block px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded transition-colors"
                  >
                    Select Seats
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

