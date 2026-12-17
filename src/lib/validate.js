const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Mengembalikan { 'path.field': pesan }; kosong berarti valid. Kunci sama dengan errors dari API.
export function validateRegister(f) {
  const e = {}
  if (f.nama.trim().length < 3) e.nama = 'Nama minimal 3 karakter.'
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Masukkan email yang valid, mis. nama@mail.com.'
  if (f.password.length < 6) e.password = 'Kata sandi minimal 6 karakter.'
  else if (!/\d/.test(f.password) || !/[a-z]/i.test(f.password)) e.password = 'Gunakan kombinasi huruf dan angka.'
  if (f.konfirmasi !== f.password) e.konfirmasi = 'Konfirmasi tidak sama dengan kata sandi.'
  return e
}

export function validateLogin(f) {
  const e = {}
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Masukkan email yang valid.'
  if (!f.password) e.password = 'Kata sandi wajib diisi.'
  return e
}

export function validateMahasiswa(f) {
  const e = {}
  if (!/^\d{5,15}$/.test(f.nim.trim())) e.nim = 'NIM berisi 5–15 digit angka.'
  if (f.nama.trim().length < 3) e.nama = 'Nama minimal 3 karakter.'
  if (!f.jurusan.trim()) e.jurusan = 'Pilih jurusan.'
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Masukkan email yang valid.'
  if (f.alamat.jalan.trim().length < 5) e['alamat.jalan'] = 'Tulis alamat jalan minimal 5 karakter.'
  if (!f.alamat.kota.trim()) e['alamat.kota'] = 'Kota wajib diisi.'
  else if (!/^[a-zA-Z\s.'-]+$/.test(f.alamat.kota.trim())) e['alamat.kota'] = 'Nama kota hanya berisi huruf.'
  return e
}
