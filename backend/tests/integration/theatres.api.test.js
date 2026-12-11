process.env.JWT_SECRET = 'test_jwt_secret';

jest.mock('../../src/models/Theatre');
jest.mock('../../src/models/User');

const request = require('supertest');
const app = require('../../src/app');
const Theatre = require('../../src/models/Theatre');
const User = require('../../src/models/User');
const { generateToken } = require('../../src/utils/jwt');

describe('Theatres API Integration Tests', () => {
  const adminToken = generateToken({ id: 'admin1', role: 'admin' });

  beforeEach(() => {
    User.findById.mockReturnValue({
      select: jest.fn().mockResolvedValue({ _id: 'admin1', role: 'admin' }),
    });
  });

  test('POST /api/theatres creates a theatre', async () => {
    Theatre.create.mockResolvedValue({
      _id: 't1',
      name: 'Grand Cineplex',
      location: 'Downtown',
      address: '101 Cinema Blvd',
    });

    const res = await request(app)
      .post('/api/theatres')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Grand Cineplex', location: 'Downtown', address: '101 Cinema Blvd' });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.name).toBe('Grand Cineplex');
  });

  test('GET /api/theatres lists theatres', async () => {
    Theatre.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([{ _id: 't1', name: 'Grand Cineplex' }]),
    });

    const res = await request(app).get('/api/theatres');
    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(1);
  });

  test('PUT /api/theatres/:id updates a theatre', async () => {
    Theatre.findByIdAndUpdate.mockResolvedValue({ _id: 't1', name: 'Updated Cineplex' });

    const res = await request(app)
      .put('/api/theatres/t1')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Updated Cineplex' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.name).toBe('Updated Cineplex');
  });

  test('DELETE /api/theatres/:id deletes a theatre', async () => {
    Theatre.findByIdAndDelete.mockResolvedValue({ _id: 't1' });

    const res = await request(app)
      .delete('/api/theatres/t1')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

