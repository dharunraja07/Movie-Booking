import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { showService } from '../services/showService';
import { bookingService } from '../services/bookingService';
import { useAuth } from '../hooks/useAuth';
import Loader from '../components/Loader';
import { formatDate, formatCurrency } from '../utils/formatters';

export default function SeatSelectionPage() {
  const { showId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [showInfo, setShowInfo] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSeats = async () => {
      try {
        const data = await showService.getSeats(showId);
        setShowInfo(data.show);
        setSeats(data.seats);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load seat layout.');
      } finally {
        setLoading(false);
      }
    };
    fetchSeats();
  }, [showId]);

  // Group seats by row for cinema layout display
  const seatsByRow = useMemo(() => {
    const grouped = new Map();
    for (const seat of seats) {
      if (!grouped.has(seat.row)) {
        grouped.set(seat.row, []);
      }
      grouped.get(seat.row).push(seat);
    }
    return [...grouped.entries()];
  }, [seats]);

  const totalPrice = useMemo(() => {
    const seatMap = new Map(seats.map((s) => [s.seatNumber, s]));
    return selectedSeats.reduce((sum, num) => {
      const seat = seatMap.get(num);
      return sum + (seat ? seat.price : 0);
    }, 0);
  }, [seats, selectedSeats]);

  const toggleSeat = (seat) => {
    if (seat.status === 'booked') return;

    setSelectedSeats((prev) =>
      prev.includes(seat.seatNumber)
        ? prev.filter((s) => s !== seat.seatNumber)
        : [...prev, seat.seatNumber]
    );
  };

  const handleConfirmBooking = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/shows/${showId}/seats` } } });
      return;
    }

    if (selectedSeats.length === 0) return;

    setSubmitting(true);
    setError('');
    try {
      const booking = await bookingService.create({
        showId,
        selectedSeats,
      });
      navigate(`/bookings/${booking._id}/confirmation`);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
      // Refresh seat availability in case another user booked them
      try {
        const refreshed = await showService.getSeats(showId);
        setSeats(refreshed.seats);
        setSelectedSeats([]);
      } catch {
        // ignore refresh error
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader text="Loading cinema seats..." />;

  return (
    <div className="space-y-8">
      {/* Show Header */}
      {showInfo && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-white">{showInfo.movie?.title}</h1>
            <p className="text-sm text-zinc-400">
              {showInfo.theatre?.name} ({showInfo.theatre?.location}) &bull;{' '}
              {showInfo.screen?.screenName}
            </p>
            <p className="text-xs text-zinc-400 mt-1">
              {formatDate(showInfo.showDate)} &bull; {showInfo.startTime} - {showInfo.endTime}
            </p>
          </div>
          <div className="text-sm text-zinc-300">
            Base Ticket: <span className="font-semibold text-white">{formatCurrency(showInfo.ticketPrice)}</span>
          </div>
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-950/60 border border-red-800 rounded text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-zinc-300">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded bg-zinc-800 border border-zinc-700 inline-block" />
          <span>Available</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded bg-red-600 border border-red-500 inline-block" />
          <span>Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded bg-zinc-950 border border-zinc-800 opacity-40 inline-block" />
          <span>Booked</span>
        </div>
      </div>

      {/* Screen Indicator */}
      <div className="max-w-2xl mx-auto text-center space-y-2">
        <div className="h-2 bg-zinc-700 rounded-full w-3/4 mx-auto" />
        <p className="text-xs uppercase tracking-widest text-zinc-500">Screen This Way</p>
      </div>

      {/* Seat Grid */}
      <div className="overflow-x-auto pb-4">
        <div className="min-w-max mx-auto space-y-3 flex flex-col items-center">
          {seatsByRow.map(([rowLabel, rowSeats]) => {
            const category = rowSeats[0]?.category || 'Standard';
            const rowPrice = rowSeats[0]?.price || 0;
            return (
              <div key={rowLabel} className="flex items-center gap-3">
                <div className="w-28 text-right text-xs text-zinc-400 pr-2">
                  <span className="font-semibold text-zinc-200">{rowLabel}</span>{' '}
                  <span className="text-[11px]">
                    ({category} {formatCurrency(rowPrice)})
                  </span>
                </div>
                <div className="flex gap-2">
                  {rowSeats.map((seat) => {
                    const isBooked = seat.status === 'booked';
                    const isSelected = selectedSeats.includes(seat.seatNumber);

                    let seatClasses =
                      'bg-zinc-800 border-zinc-700 text-zinc-200 hover:border-red-500 cursor-pointer';
                    if (isBooked) {
                      seatClasses =
                        'bg-zinc-950 border-zinc-800 text-zinc-600 opacity-40 cursor-not-allowed';
                    } else if (isSelected) {
                      seatClasses = 'bg-red-600 border-red-500 text-white cursor-pointer';
                    }

                    return (
                      <button
                        key={seat.seatNumber}
                        type="button"
                        disabled={isBooked}
                        onClick={() => toggleSeat(seat)}
                        title={`${seat.seatNumber} (${seat.category}) - ${formatCurrency(seat.price)}`}
                        className={`w-9 h-9 rounded border text-xs font-medium transition-colors ${seatClasses}`}
                      >
                        {seat.seatNumber}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Booking Summary Bar */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm text-zinc-400">
            Selected Seats:{' '}
            <span className="text-white font-medium">
              {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None'}
            </span>
          </p>
          <p className="text-lg font-bold text-white">
            Total: <span className="text-red-500">{formatCurrency(totalPrice)}</span>
          </p>
        </div>

        <button
          type="button"
          disabled={selectedSeats.length === 0 || submitting}
          onClick={handleConfirmBooking}
          className="px-6 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded transition-colors cursor-pointer"
        >
          {submitting
            ? 'Confirming...'
            : isAuthenticated
              ? 'Confirm Booking'
              : 'Login to Book'}
        </button>
      </div>
    </div>
  );
}

