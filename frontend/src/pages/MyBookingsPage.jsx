import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { bookingService } from '../services/bookingService';
import Loader from '../components/Loader';
import { formatDate, formatCurrency } from '../utils/formatters';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const fetchBookings = async () => {
    try {
      const data = await bookingService.getMyBookings();
      setBookings(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    setCancellingId(bookingId);
    setError('');
    try {
      await bookingService.cancel(bookingId);
      await fetchBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  const { upcoming, previous } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingList = [];
    const previousList = [];

    for (const b of bookings) {
      const showDate = b.show?.showDate ? new Date(b.show.showDate) : null;
      if (b.bookingStatus === 'confirmed' && showDate && showDate >= today) {
        upcomingList.push(b);
      } else {
        previousList.push(b);
      }
    }
    return { upcoming: upcomingList, previous: previousList };
  }, [bookings]);

  if (loading) return <Loader text="Loading your bookings..." />;

  const renderBookingCard = (booking, allowCancel) => (
    <div
      key={booking._id}
      className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-white">{booking.show?.movie?.title || 'Movie'}</h3>
          <span
            className={`text-[11px] uppercase px-2 py-0.5 rounded font-medium ${
              booking.bookingStatus === 'confirmed'
                ? 'bg-emerald-950 text-emerald-400'
                : 'bg-red-950 text-red-400'
            }`}
          >
            {booking.bookingStatus}
          </span>
        </div>
        <p className="text-xs text-zinc-400">
          Ref: <span className="font-mono text-zinc-300">{booking.bookingReference}</span>
        </p>
        <p className="text-xs text-zinc-400">
          {booking.show?.theatre?.name} &bull; {booking.show?.screen?.screenName}
        </p>
        <p className="text-xs text-zinc-300">
          {formatDate(booking.show?.showDate)} at {booking.show?.startTime} &bull; Seats:{' '}
          <span className="font-medium text-white">{booking.selectedSeats?.join(', ')}</span>
        </p>
      </div>

      <div className="flex flex-col sm:items-end gap-2">
        <p className="text-base font-bold text-red-500">{formatCurrency(booking.totalAmount)}</p>
        <div className="flex gap-2">
          <Link
            to={`/bookings/${booking._id}/confirmation`}
            className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs rounded transition-colors"
          >
            View Details
          </Link>
          {allowCancel && booking.bookingStatus === 'confirmed' && (
            <button
              type="button"
              disabled={cancellingId === booking._id}
              onClick={() => handleCancel(booking._id)}
              className="px-3 py-1.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs rounded transition-colors cursor-pointer"
            >
              {cancellingId === booking._id ? 'Cancelling...' : 'Cancel'}
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">My Bookings</h1>
        <p className="text-sm text-zinc-400">View your upcoming and past reservations</p>
      </div>

      {error && (
        <div className="p-3 bg-red-950/60 border border-red-800 rounded text-sm text-red-300">
          {error}
        </div>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-white">Upcoming Bookings</h2>
        {upcoming.length === 0 ? (
          <p className="text-sm text-zinc-400 bg-zinc-900 border border-zinc-800 rounded p-4">
            No upcoming bookings.
          </p>
        ) : (
          <div className="space-y-3">{upcoming.map((b) => renderBookingCard(b, true))}</div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-white">Previous & Cancelled Bookings</h2>
        {previous.length === 0 ? (
          <p className="text-sm text-zinc-400 bg-zinc-900 border border-zinc-800 rounded p-4">
            No previous bookings.
          </p>
        ) : (
          <div className="space-y-3">{previous.map((b) => renderBookingCard(b, false))}</div>
        )}
      </section>
    </div>
  );
}

