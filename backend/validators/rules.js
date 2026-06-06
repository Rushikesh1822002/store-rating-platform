/**
 * Input validation rules as requested by the user requirements.
 * Used for both creating users/registrations and updating settings.
 */

const validateEmail = (email) => {
  if (!email) return 'Email is required';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return 'Email format is invalid';
  return null;
};

const validateName = (name) => {
  if (!name) return 'Name is required';
  const len = name.trim().length;
  if (len < 20) return 'Name must be at least 20 characters';
  if (len > 60) return 'Name must not exceed 60 characters';
  return null;
};

const validateAddress = (address) => {
  if (!address) return 'Address is required';
  const len = address.trim().length;
  if (len > 400) return 'Address must not exceed 400 characters';
  return null;
};

const validatePassword = (password) => {
  if (!password) return 'Password is required';
  const len = password.length;
  if (len < 8) return 'Password must be at least 8 characters';
  if (len > 16) return 'Password must not exceed 16 characters';
  
  const hasUppercase = /[A-Z]/.test(password);
  if (!hasUppercase) return 'Password must contain at least one uppercase letter';
  
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  if (!hasSpecial) return 'Password must contain at least one special character';
  
  return null;
};

module.exports = {
  validateEmail,
  validateName,
  validateAddress,
  validatePassword,
};
