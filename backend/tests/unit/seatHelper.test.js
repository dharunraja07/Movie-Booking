const {
  generateSeatLayout,
  calculateTotalAmount,
  checkSeatAvailability,
  generateBookingReference,
} = require('../../src/utils/seatHelper');

describe('Seat & Booking Calculation Unit Tests', () => {
  const sampleLayout = [
    { seatNumber: 'A1', row: 'A', category: 'Standard', priceOffset: 0 },
    { seatNumber: 'A2', row: 'A', category: 'Standard', priceOffset: 0 },
    { seatNumber: 'C1', row: 'C', category: 'Premium', priceOffset: 50 },
    { seatNumber: 'E1', row: 'E', category: 'VIP', priceOffset: 100 },
  ];

  test('generateSeatLayout creates expected number of seats', () => {
    const layout = generateSeatLayout(5, 8);
    expect(layout).toHaveLength(40);
    expect(layout[0].seatNumber).toBe('A1');
    expect(layout[39].seatNumber).toBe('E8');
  });

  test('calculateTotalAmount computes price from basePrice and seat offsets', () => {
    const total = calculateTotalAmount(200, sampleLayout, ['A1', 'C1', 'E1']);
    expect(total).toBe(200 + 250 + 300);
  });

  test('calculateTotalAmount throws error for unknown seat', () => {
    expect(() => calculateTotalAmount(200, sampleLayout, ['Z9'])).toThrow('Invalid seat number');
  });

  test('checkSeatAvailability detects booked, duplicate, and invalid seats', () => {
    expect(checkSeatAvailability(sampleLayout, ['A1'], ['A1']).available).toBe(false);
    expect(checkSeatAvailability(sampleLayout, [], ['A2', 'A2']).available).toBe(false);
    expect(checkSeatAvailability(sampleLayout, [], ['Z9']).available).toBe(false);
    expect(checkSeatAvailability(sampleLayout, ['A1'], ['A2', 'C1']).available).toBe(true);
  });

  test('generateBookingReference creates formatted reference', () => {
    const ref = generateBookingReference();
    expect(ref).toMatch(/^MTR-\d{8}-[A-F0-9]{6}$/);
  });
});

