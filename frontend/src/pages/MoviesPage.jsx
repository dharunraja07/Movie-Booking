import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { movieService } from '../services/movieService';
import MovieCard from '../components/MovieCard';
import Loader from '../components/Loader';

export default function MoviesPage() {
  const [searchParams] = useSearchParams();
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [genreFilter, setGenreFilter] = useState('');
  const [languageFilter, setLanguageFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const data = await movieService.getAll();
        setMovies(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load movies.');
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, []);

  const genres = useMemo(
    () => [...new Set(movies.map((m) => m.genre).filter(Boolean))],
    [movies]
  );

  const languages = useMemo(
    () => [...new Set(movies.map((m) => m.language).filter(Boolean))],
    [movies]
  );

  const filteredMovies = useMemo(() => {
    return movies.filter((movie) => {
      const matchesSearch =
        !search ||
        movie.title.toLowerCase().includes(search.toLowerCase()) ||
        movie.genre.toLowerCase().includes(search.toLowerCase());
      const matchesGenre = !genreFilter || movie.genre === genreFilter;
      const matchesLanguage = !languageFilter || movie.language === languageFilter;
      const matchesStatus = !statusFilter || movie.status === statusFilter;
      return matchesSearch && matchesGenre && matchesLanguage && matchesStatus;
    });
  }, [movies, search, genreFilter, languageFilter, statusFilter]);

  if (loading) return <Loader text="Loading movies..." />;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-white">Movies</h1>
        <p className="text-sm text-zinc-400">Browse all currently showing and upcoming movies</p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-zinc-900 border border-zinc-800 p-4 rounded-lg">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title..."
            className="w-full pl-9 pr-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white focus:outline-none focus:border-red-600"
          />
        </div>

        <select
          value={genreFilter}
          onChange={(e) => setGenreFilter(e.target.value)}
          className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white focus:outline-none focus:border-red-600"
        >
          <option value="">All Genres</option>
          {genres.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>

        <select
          value={languageFilter}
          onChange={(e) => setLanguageFilter(e.target.value)}
          className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white focus:outline-none focus:border-red-600"
        >
          <option value="">All Languages</option>
          {languages.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white focus:outline-none focus:border-red-600"
        >
          <option value="">All Statuses</option>
          <option value="now_showing">Now Showing</option>
          <option value="upcoming">Upcoming</option>
        </select>
      </div>

      {error && (
        <div className="p-4 bg-red-950/50 border border-red-800 rounded text-sm text-red-300">
          {error}
        </div>
      )}

      {filteredMovies.length === 0 ? (
        <div className="text-center py-12 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 text-sm">
          No movies match your search criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
          {filteredMovies.map((movie) => (
            <MovieCard key={movie._id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}

