import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import { movieService } from '../services/movieService';
import MovieCard from '../components/MovieCard';
import Loader from '../components/Loader';

export default function HomePage() {
  const [movies, setMovies] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const data = await movieService.getAll();
        setMovies(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load movies. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    navigate(`/movies?search=${encodeURIComponent(searchTerm.trim())}`);
  };

  if (loading) return <Loader text="Loading movies..." />;

  const nowShowing = movies.filter((movie) => movie.status === 'now_showing');
  const upcoming = movies.filter((movie) => movie.status === 'upcoming');

  return (
    <div className="space-y-9">
      <section className="cine-hero">
        <div className="cine-hero-content">
          <span className="cine-eyebrow">Welcome to CineBook</span>
          <h1>Book your movie tickets online.</h1>
          <p>Find movies, choose a showtime and reserve your seats in a few simple steps.</p>
          <div className="cine-actions">
            <Link to="/movies" className="cine-primary">Browse movies <ArrowRight size={15} className="ml-2" /></Link>
          </div>
        </div>
      </section>

      <form onSubmit={handleSearch} className="cine-search">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search movies..." className="w-full !pl-10" />
        </div>
        <button type="submit">Search</button>
      </form>

      {error && <p className="rounded border border-red-800 bg-red-950/30 p-3 text-sm text-red-300">{error}</p>}

      <section>
        <div className="cine-section-head">
          <h2>Now Showing</h2>
          <Link to="/movies?status=now_showing" className="flex items-center gap-1">View all <ArrowRight size={14} /></Link>
        </div>
        {nowShowing.length ? <div className="cine-movie-grid">{nowShowing.slice(0, 8).map((movie) => <MovieCard key={movie._id} movie={movie} />)}</div> : <p className="text-sm text-zinc-400">No movies currently showing.</p>}
      </section>

      <section>
        <div className="cine-section-head">
          <h2>Coming Soon</h2>
          <Link to="/movies?status=upcoming" className="flex items-center gap-1">View all <ArrowRight size={14} /></Link>
        </div>
        {upcoming.length ? <div className="cine-movie-grid">{upcoming.slice(0, 8).map((movie) => <MovieCard key={movie._id} movie={movie} />)}</div> : <p className="text-sm text-zinc-400">No upcoming movies available.</p>}
      </section>
    </div>
  );
}
