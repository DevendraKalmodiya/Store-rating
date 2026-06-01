export const validateName = (value) => {
  if (!value) return 'Name is required';
  if (value.length < 20) return 'Name must be at least 20 characters';
  if (value.length > 60) return 'Name must be at most 60 characters';
  return null;
};

export const validateEmail = (value) => {
  if (!value) return 'Email is required';
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(value)) return 'Invalid email format';
  return null;
};

export const validatePassword = (value) => {
  if (!value) return 'Password is required';
  if (value.length < 8 || value.length > 16) return 'Password must be 8-16 characters';
  if (!/[A-Z]/.test(value)) return 'Password must contain at least one uppercase letter';
  if (!/[^a-zA-Z0-9]/.test(value)) return 'Password must contain at least one special character';
  return null;
};

export const validateAddress = (value) => {
  if (value && value.length > 400) return 'Address must be at most 400 characters';
  return null;
};
