export function validateIdentifier(identifier: string) {
  const value = identifier.trim();
  if (!value) return 'Identifier wajib diisi.';
  if (value.length < 3) return 'Identifier minimal 3 karakter.';
  if (value.length > 255) return 'Identifier maksimal 255 karakter.';
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const isUsername = /^[A-Za-z0-9._-]+$/.test(value);
  if (!isEmail && !isUsername) return 'Gunakan email valid atau username berisi huruf, angka, titik, garis bawah, dan minus.';
  return '';
}

export function validatePassword(password: string) {
  if (!password.trim()) return 'Password wajib diisi.';
  if (password.length < 8) return 'Password minimal 8 karakter.';
  if (password.length > 128) return 'Password maksimal 128 karakter.';
  return '';
}

export function validateTitle(title: string) {
  const value = title.trim();
  if (!value) return 'Title wajib diisi.';
  if (value.length > 120) return 'Title maksimal 120 karakter.';
  return '';
}

export function validateDescription(description: string) {
  if (description.trim().length > 500) return 'Description maksimal 500 karakter.';
  return '';
}
