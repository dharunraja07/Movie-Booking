import { Link } from 'react-router-dom';
import { Clock, Star } from 'lucide-react';
import { formatDate, formatDuration } from '../utils/formatters';
export default function MovieCard({ movie }) {
  return <article className="cine-movie-card"><Link to={`/movies/${movie._id}`} className="block cine-movie-poster"><img src={movie.posterUrl} alt={movie.title} loading="lazy" /></Link><div className="cine-movie-info"><div className="flex items-start justify-between gap-2"><h3 className="cine-movie-title">{movie.title}</h3><span className="cine-movie-rating flex items-center gap-1 shrink-0"><Star size={12} fill="currentColor" />{movie.rating > 0 ? movie.rating : 'NR'}</span></div><p className="cine-movie-meta">{movie.genre} · {movie.language}</p><div className="flex items-center justify-between cine-movie-meta mt-3"><span className="flex items-center gap-1"><Clock size={12} />{formatDuration(movie.duration)}</span><span>{formatDate(movie.releaseDate)}</span></div><Link to={`/movies/${movie._id}`} className="cine-movie-cta">View movie details</Link></div></article>;
}
