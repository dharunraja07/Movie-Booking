process.env.JWT_SECRET = 'test_jwt_secret';

jest.mock('../../src/models/Movie');
jest.mock('../../src/models/User');

const request = require('supertest');
const app = require('../../src/app');
const Movie = require('../../src/models/Movie');
const User = require('../../src/models/User');
const { generateToken } = require('../../src/utils/jwt');

describe('Movies API Integration Tests', () => {
  const adminToken = generateToken({ id: 'admin1', role: 'admin' });

  beforeEach(() => {
    User.findById.mockReturnValue({
      select: jest.fn().mockResolvedValue({
        _id: 'admin1',
        name: 'Admin',
        role: 'admin',
      }),
    });
  });

  test('GET /api/movies returns all movies', async () => {
    Movie.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([{ _id: 'm1', title: 'Inception' }]),
    });

    const res = await request(app).get('/api/movies');
    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(1);
  });

  test('GET /api/movies/:id returns movie details', async () => {
    Movie.findById.mockResolvedValue({ _id: 'm1', title: 'Inception' });

    const res = await request(app).get('/api/movies/m1');
    expect(res.statusCode).toBe(200);
    expect(res.body.data.title).toBe('Inception');
  });

  test('POST /api/movies creates a movie for admin', async () => {
    const newMovie = { _id: 'm2', title: 'Interstellar', genre: 'Sci-Fi' };
    Movie.create.mockResolvedValue(newMovie);

    const res = await request(app)
      .post('/api/movies')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Interstellar', genre: 'Sci-Fi' });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.title).toBe('Interstellar');
  });

  test('PUT /api/movies/:id updates a movie', async () => {
    Movie.findByIdAndUpdate.mockResolvedValue({
      _id: 'm1',
      title: 'Inception Updated',
      language: 'Tamil',
    });

    const res = await request(app)
      .put('/api/movies/m1')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Inception Updated', language: 'Tamil' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.title).toBe('Inception Updated');
    expect(res.body.data.language).toBe('Tamil');
    expect(Movie.findByIdAndUpdate).toHaveBeenCalledWith(
      'm1',
      { title: 'Inception Updated', language: 'Tamil' },
      { new: true, runValidators: true }
    );
  });

  test('DELETE /api/movies/:id deletes a movie', async () => {
    Movie.findByIdAndDelete.mockResolvedValue({ _id: 'm1' });

    const res = await request(app)
      .delete('/api/movies/m1')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

