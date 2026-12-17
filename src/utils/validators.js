export function isRequired(value) {
  return String(value ?? '').trim().length > 0;
}

export function isNonNegativeNumber(value) {
  const num = Number(value);
  return !Number.isNaN(num) && num >= 0;
}

export function isPositiveNumber(value) {
  const num = Number(value);
  return !Number.isNaN(num) && num > 0;
}

export function isValidPhone(phone) {
  return /^[0-9+\-\s()]{7,15}$/.test(String(phone ?? '').trim());
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email ?? '').trim());
}
