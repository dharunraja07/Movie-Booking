import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, XCircle } from 'lucide-react';
import { bookingService } from '../services/bookingService';
import Loader from '../components/Loader';
import { formatDate, formatCurrency } from '../utils/formatters';

export default function BookingConfirmationPage() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const data = await bookingService.getById(id);
        setBooking(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load booking details.');
      } finally {
        setLoading(false);
      }
    };
    fetchBooking();
  }, [id]);

  if (loading) return <Loader text="Loading booking confirmation..." />;
  if (error) {
    return (
      <div className="p-4 bg-red-950/50 border border-red-800 rounded text-sm text-red-300">
        {error}
      </div>
    );
  }
  if (!booking) return null;

  const isConfirmed = booking.bookingStatus === 'confirmed';

  return (
    <div className="max-w-xl mx-auto bg-zinc-900 border border-zinc-800 rounded-lg p-6 space-y-6">
      <div className="flex items-center gap-3">
        {isConfirmed ? (
          <CheckCircle className="w-8 h-8 text-emerald-500 shrink-0" />
        ) : (
          <XCircle className="w-8 h-8 text-red-500 shrink-0" />
        )}
        <div>
          <h1 className="text-xl font-bold text-white">
            {isConfirmed ? 'Booking Confirmed' : 'Booking Cancelled'}
          </h1>
          <p className="text-sm text-zinc-400">
            Reference: <span className="text-white font-mono">{booking.bookingReference}</span>
          </p>
        </div>
      </div>

      <div className="border-t border-b border-zinc-800 py-4 space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="text-zinc-400">Movie</span>
          <span className="text-white font-medium">{booking.show?.movie?.title}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-400">Theatre</span>
          <span className="text-white">
            {booking.show?.theatre?.name} ({booking.show?.theatre?.location})
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-400">Screen</span>
          <span className="text-white">{booking.show?.screen?.screenName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-400">Show Date</span>
          <span className="text-white">{formatDate(booking.show?.showDate)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-400">Show Timing</span>
          <span className="text-white">
            {booking.show?.startTime} - {booking.show?.endTime}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-400">Selected Seats</span>
          <span className="text-white font-medium">{booking.selectedSeats?.join(', ')}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-400">Status</span>
          <span
            className={`font-semibold uppercase text-xs px-2 py-0.5 rounded ${
              isConfirmed ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'
            }`}
          >
            {booking.bookingStatus}
          </span>
        </div>
        <div className="flex justify-between pt-2 border-t border-zinc-800 text-base font-bold">
          <span className="text-white">Total Amount</span>
          <span className="text-red-500">{formatCurrency(booking.totalAmount)}</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          to="/my-bookings"
          className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded transition-colors"
        >
          View My Bookings
        </Link>
        <Link
          to="/movies"
          className="px-5 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-medium rounded transition-colors"
        >
          Browse Movies
        </Link>
      </div>
    </div>
  );
}

