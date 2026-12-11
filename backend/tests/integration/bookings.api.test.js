process.env.JWT_SECRET = 'test_jwt_secret';

jest.mock('../../src/models/Booking');
jest.mock('../../src/models/Show');
jest.mock('../../src/models/User');

const request = require('supertest');
const app = require('../../src/app');
const Booking = require('../../src/models/Booking');
const Show = require('../../src/models/Show');
const User = require('../../src/models/User');
const { generateToken } = require('../../src/utils/jwt');

describe('Bookings API Integration Tests', () => {
  const customerToken = generateToken({ id: 'cust1', role: 'customer' });

  beforeEach(() => {
    User.findById.mockReturnValue({
      select: jest.fn().mockResolvedValue({
        _id: 'cust1',
        name: 'Customer',
        role: 'customer',
      }),
    });
  });

  test('POST /api/bookings rejects unauthenticated booking request', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .send({ showId: 'sh1', selectedSeats: ['A1'] });

    expect(res.statusCode).toBe(401);
  });

  test('POST /api/bookings calculates amount on backend and creates booking', async () => {
    const mockShow = {
      _id: 'sh1',
      ticketPrice: 200,
      bookedSeats: [],
      screen: {
        seatLayout: [
          { seatNumber: 'A1', row: 'A', category: 'Standard', priceOffset: 0 },
          { seatNumber: 'C1', row: 'C', category: 'Premium', priceOffset: 50 },
        ],
      },
    };

    Show.findById.mockReturnValue({
      populate: jest.fn().mockResolvedValue(mockShow),
    });
    Show.findOneAndUpdate.mockResolvedValue({ ...mockShow, bookedSeats: ['A1', 'C1'] });

    Booking.create.mockResolvedValue({ _id: 'b1' });
    Booking.findById.mockReturnValue({
      populate: jest.fn().mockResolvedValue({
        _id: 'b1',
        selectedSeats: ['A1', 'C1'],
        totalAmount: 450,
        bookingStatus: 'confirmed',
      }),
    });

    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ showId: 'sh1', selectedSeats: ['A1', 'C1'], totalAmount: 1 }); // tampered frontend total ignored

    expect(res.statusCode).toBe(201);
    expect(Booking.create).toHaveBeenCalledWith(
      expect.objectContaining({
        totalAmount: 450,
        selectedSeats: ['A1', 'C1'],
      })
    );
  });

  test('POST /api/bookings prevents duplicate or already-booked seat selection', async () => {
    const mockShow = {
      _id: 'sh1',
      ticketPrice: 200,
      bookedSeats: ['A1'],
      screen: {
        seatLayout: [{ seatNumber: 'A1', row: 'A', category: 'Standard', priceOffset: 0 }],
      },
    };

    Show.findById.mockReturnValue({
      populate: jest.fn().mockResolvedValue(mockShow),
    });

    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ showId: 'sh1', selectedSeats: ['A1'] });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/already booked/i);
  });

  test('GET /api/bookings/:id prevents unauthorized access to another user booking', async () => {
    Booking.findById.mockReturnValue({
      populate: jest.fn().mockReturnValue({
        populate: jest.fn().mockResolvedValue({
          _id: 'b1',
          user: { _id: 'otherUser' },
        }),
      }),
    });

    const res = await request(app)
      .get('/api/bookings/b1')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.statusCode).toBe(403);
  });

  test('PUT /api/bookings/:id/cancel cancels booking and releases seats', async () => {
    const mockBooking = {
      _id: 'b1',
      user: 'cust1',
      show: { _id: 'sh1' },
      selectedSeats: ['A1'],
      bookingStatus: 'confirmed',
      save: jest.fn().mockResolvedValue(true),
    };

    Booking.findById.mockReturnValue({
      populate: jest.fn().mockResolvedValue(mockBooking),
    });
    Show.findByIdAndUpdate.mockResolvedValue(true);

    const res = await request(app)
      .put('/api/bookings/b1/cancel')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.statusCode).toBe(200);
    expect(mockBooking.bookingStatus).toBe('cancelled');
    expect(Show.findByIdAndUpdate).toHaveBeenCalled();
  });
});

