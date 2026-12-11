process.env.JWT_SECRET = 'test_jwt_secret';

jest.mock('../../src/models/User');

const request = require('supertest');
const app = require('../../src/app');
const User = require('../../src/models/User');
const { generateToken } = require('../../src/utils/jwt');

describe('Auth API Integration Tests', () => {
  test('POST /api/auth/register registers a new customer', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({
      _id: 'user1',
      name: 'Alice',
      email: 'alice@example.com',
      phone: '9876543210',
      role: 'customer',
      createdAt: new Date(),
    });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@example.com',
      phone: '9876543210',
      password: 'password123',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.role).toBe('customer');
  });

  test('POST /api/auth/register returns 409 for duplicate email', async () => {
    User.findOne.mockResolvedValue({ _id: 'existing' });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@example.com',
      phone: '9876543210',
      password: 'password123',
    });

    expect(res.statusCode).toBe(409);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/auth/login logs in valid user and rejects invalid password', async () => {
    const mockUser = {
      _id: 'user1',
      name: 'Alice',
      email: 'alice@example.com',
      phone: '9876543210',
      role: 'customer',
      createdAt: new Date(),
      comparePassword: jest.fn().mockResolvedValue(true),
    };

    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(mockUser),
    });

    const okRes = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'password123',
    });
    expect(okRes.statusCode).toBe(200);
    expect(okRes.body.data.token).toBeDefined();

    mockUser.comparePassword.mockResolvedValue(false);
    const badRes = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'wrongpassword',
    });
    expect(badRes.statusCode).toBe(401);
  });

  test('GET /api/auth/me rejects missing or invalid token and accepts valid token', async () => {
    const noTokenRes = await request(app).get('/api/auth/me');
    expect(noTokenRes.statusCode).toBe(401);

    const badTokenRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token');
    expect(badTokenRes.statusCode).toBe(401);

    const token = generateToken({ id: 'user1', role: 'customer' });
    User.findById.mockReturnValue({
      select: jest.fn().mockResolvedValue({
        _id: 'user1',
        name: 'Alice',
        email: 'alice@example.com',
        phone: '9876543210',
        role: 'customer',
      }),
    });

    const okRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(okRes.statusCode).toBe(200);
    expect(okRes.body.data.user.email).toBe('alice@example.com');
  });
});

