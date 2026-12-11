/**
 * Pure validation helper functions for authentication and booking inputs.
 */

const isValidEmail = (email) => {
  if (typeof email !== 'string') return false;
  return /^\S+@\S+\.\S+$/.test(email.trim());
};

const validatePasswordStrength = (password) => {
  if (typeof password !== 'string' || password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters long.' };
  }
  return { valid: true, message: '' };
};

const validateRegistrationInput = ({ name, email, password, phone }) => {
  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return { valid: false, message: 'Name must be at least 2 characters long.' };
  }
  if (!isValidEmail(email)) {
    return { valid: false, message: 'Please provide a valid email address.' };
  }
  const passwordCheck = validatePasswordStrength(password);
  if (!passwordCheck.valid) {
    return passwordCheck;
  }
  if (!phone || typeof phone !== 'string' || phone.trim().length < 7) {
    return { valid: false, message: 'Please provide a valid phone number.' };
  }
  return { valid: true, message: '' };
};

const validateLoginInput = ({ email, password }) => {
  if (!isValidEmail(email)) {
    return { valid: false, message: 'Please provide a valid email address.' };
  }
  if (!password || typeof password !== 'string') {
    return { valid: false, message: 'Password is required.' };
  }
  return { valid: true, message: '' };
};

module.exports = {
  isValidEmail,
  validatePasswordStrength,
  validateRegistrationInput,
  validateLoginInput,
};

