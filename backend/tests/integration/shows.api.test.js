process.env.JWT_SECRET = 'test_jwt_secret';

jest.mock('../../src/models/Show');
jest.mock('../../src/models/Movie');
jest.mock('../../src/models/Theatre');
jest.mock('../../src/models/Screen');
jest.mock('../../src/models/User');

const request = require('supertest');
const app = require('../../src/app');
const Show = require('../../src/models/Show');
const Movie = require('../../src/models/Movie');
const Theatre = require('../../src/models/Theatre');
const Screen = require('../../src/models/Screen');
const User = require('../../src/models/User');
const { generateToken } = require('../../src/utils/jwt');

describe('Shows API Integration Tests', () => {
  const adminToken = generateToken({ id: 'admin1', role: 'admin' });

  beforeEach(() => {
    User.findById.mockReturnValue({
      select: jest.fn().mockResolvedValue({ _id: 'admin1', role: 'admin' }),
    });
  });

  test('POST /api/shows creates a showtime', async () => {
    Movie.findById.mockResolvedValue({ _id: 'm1' });
    Theatre.findById.mockResolvedValue({ _id: 't1' });
    Screen.findById.mockResolvedValue({ _id: 'sc1', theatre: 't1' });
    Show.create.mockResolvedValue({
      _id: 'sh1',
      movie: 'm1',
      theatre: 't1',
      screen: 'sc1',
      ticketPrice: 200,
    });

    const res = await request(app)
      .post('/api/shows')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        movie: 'm1',
        theatre: 't1',
        screen: 'sc1',
        showDate: '2026-12-20',
        startTime: '18:00',
        endTime: '20:30',
        ticketPrice: 200,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.ticketPrice).toBe(200);
  });

  test('GET /api/shows returns available shows', async () => {
    const queryChain = {
      populate: jest.fn().mockReturnThis(),
      sort: jest.fn().mockResolvedValue([{ _id: 'sh1', startTime: '18:00' }]),
    };
    Show.find.mockReturnValue(queryChain);

    const res = await request(app).get('/api/shows');
    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(1);
  });

  test('PUT /api/shows/:id updates a showtime', async () => {
    Show.findByIdAndUpdate.mockResolvedValue({ _id: 'sh1', ticketPrice: 250 });

    const res = await request(app)
      .put('/api/shows/sh1')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ticketPrice: 250 });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.ticketPrice).toBe(250);
  });

  test('DELETE /api/shows/:id deletes a showtime', async () => {
    Show.findByIdAndDelete.mockResolvedValue({ _id: 'sh1' });

    const res = await request(app)
      .delete('/api/shows/sh1')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

