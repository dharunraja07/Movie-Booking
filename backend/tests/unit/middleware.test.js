jest.mock('../../src/models/User');
jest.mock('../../src/utils/jwt');

const User = require('../../src/models/User');
const { verifyToken } = require('../../src/utils/jwt');
const protect = require('../../src/middleware/auth.middleware');
const authorizeAdmin = require('../../src/middleware/admin.middleware');
const errorHandler = require('../../src/middleware/error.middleware');
const AppError = require('../../src/utils/AppError');

describe('Middleware Unit Tests', () => {
  test('protect rejects request without Bearer token', async () => {
    const req = { headers: {} };
    const next = jest.fn();

    await protect(req, {}, next);
    expect(next).toHaveBeenCalledWith(expect.any(AppError));
    expect(next.mock.calls[0][0].statusCode).toBe(401);
  });

  test('protect attaches user when token is valid', async () => {
    const mockUser = { _id: 'u1', name: 'Alice', role: 'customer' };
    verifyToken.mockReturnValue({ id: 'u1' });
    User.findById.mockReturnValue({
      select: jest.fn().mockResolvedValue(mockUser),
    });

    const req = { headers: { authorization: 'Bearer validtoken' } };
    const next = jest.fn();

    await protect(req, {}, next);
    expect(req.user).toEqual(mockUser);
    expect(next).toHaveBeenCalledWith();
  });

  test('authorizeAdmin blocks non-admin users and allows admin', () => {
    const nextDeny = jest.fn();
    authorizeAdmin({ user: { role: 'customer' } }, {}, nextDeny);
    expect(nextDeny.mock.calls[0][0].statusCode).toBe(403);

    const nextAllow = jest.fn();
    authorizeAdmin({ user: { role: 'admin' } }, {}, nextAllow);
    expect(nextAllow).toHaveBeenCalledWith();
  });

  test('errorHandler formats AppError properly', () => {
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    errorHandler(new AppError('Not Found', 404), {}, res, jest.fn());
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ success: false, message: 'Not Found' });
  });
});

