const {
  isValidEmail,
  validatePasswordStrength,
  validateRegistrationInput,
  validateLoginInput,
} = require('../../src/utils/validation');

describe('Authentication Validation Unit Tests', () => {
  test('isValidEmail validates proper and improper emails', () => {
    expect(isValidEmail('user@example.com')).toBe(true);
    expect(isValidEmail('invalid-email')).toBe(false);
    expect(isValidEmail(null)).toBe(false);
  });

  test('validatePasswordStrength enforces minimum length of 6', () => {
    expect(validatePasswordStrength('12345').valid).toBe(false);
    expect(validatePasswordStrength('secret123').valid).toBe(true);
  });

  test('validateRegistrationInput rejects short name and accepts valid payload', () => {
    const bad = validateRegistrationInput({
      name: 'A',
      email: 'a@b.com',
      password: 'password123',
      phone: '9876543210',
    });
    expect(bad.valid).toBe(false);

    const good = validateRegistrationInput({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'password123',
      phone: '9876543210',
    });
    expect(good.valid).toBe(true);
  });

  test('validateLoginInput validates email and password presence', () => {
    expect(validateLoginInput({ email: 'bad', password: '123' }).valid).toBe(false);
    expect(validateLoginInput({ email: 'a@b.com', password: '' }).valid).toBe(false);
    expect(validateLoginInput({ email: 'a@b.com', password: 'secret' }).valid).toBe(true);
  });
});

