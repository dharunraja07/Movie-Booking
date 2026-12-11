const crypto = require('crypto');

/**
 * Generates a default cinema seat layout given row count and seats per row.
 * Front rows = Standard, middle = Premium, back rows = VIP.
 */
const generateSeatLayout = (rows = 6, seatsPerRow = 10) => {
  const layout = [];
  for (let r = 0; r < rows; r++) {
    const rowLabel = String.fromCharCode(65 + r); // A, B, C...
    let category = 'Standard';
    let priceOffset = 0;

    if (r >= Math.floor(rows * 0.4) && r < Math.floor(rows * 0.8)) {
      category = 'Premium';
      priceOffset = 50;
    } else if (r >= Math.floor(rows * 0.8)) {
      category = 'VIP';
      priceOffset = 100;
    }

    for (let s = 1; s <= seatsPerRow; s++) {
      layout.push({
        seatNumber: `${rowLabel}${s}`,
        row: rowLabel,
        category,
        priceOffset,
      });
    }
  }
  return layout;
};

/**
 * Calculates total booking amount on the backend from base ticketPrice and seat layout.
 */
const calculateTotalAmount = (basePrice, seatLayout, selectedSeats) => {
  const seatMap = new Map(seatLayout.map((seat) => [seat.seatNumber, seat]));
  let total = 0;

  for (const seatNumber of selectedSeats) {
    const seatInfo = seatMap.get(seatNumber);
    if (!seatInfo) {
      throw new Error(`Invalid seat number: ${seatNumber}`);
    }
    total += basePrice + (seatInfo.priceOffset || 0);
  }

  return total;
};

/**
 * Checks whether all selected seats exist in the screen layout and none are already booked.
 */
const checkSeatAvailability = (seatLayout, bookedSeats, selectedSeats) => {
  if (!Array.isArray(selectedSeats) || selectedSeats.length === 0) {
    return { available: false, message: 'At least one seat must be selected.' };
  }

  const uniqueSeats = new Set(selectedSeats);
  if (uniqueSeats.size !== selectedSeats.length) {
    return { available: false, message: 'Duplicate seats cannot be selected.' };
  }

  const validSeatNumbers = new Set(seatLayout.map((s) => s.seatNumber));
  const bookedSet = new Set(bookedSeats || []);

  for (const seat of selectedSeats) {
    if (!validSeatNumbers.has(seat)) {
      return { available: false, message: `Seat ${seat} does not exist on this screen.` };
    }
    if (bookedSet.has(seat)) {
      return { available: false, message: `Seat ${seat} is already booked.` };
    }
  }

  return { available: true, message: '' };
};

/**
 * Generates a readable unique booking reference, e.g. MTR-20261211-A1B2C3.
 */
const generateBookingReference = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `MTR-${datePart}-${randomPart}`;
};

module.exports = {
  generateSeatLayout,
  calculateTotalAmount,
  checkSeatAvailability,
  generateBookingReference,
};

