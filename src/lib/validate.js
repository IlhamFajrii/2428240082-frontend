import { JENIS } from './format.js'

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

export function validatePolis(f) {
  const e = {}
  if (!/^[A-Z0-9-]{5,20}$/i.test(f.nomorPolis.trim())) e.nomorPolis = 'Nomor polis 5–20 karakter: huruf, angka, atau tanda hubung.'
  if (!JENIS.includes(f.jenis)) e.jenis = 'Pilih jenis asuransi.'
  const premi = String(f.premiBulanan).trim()
  if (!/^\d+$/.test(premi) || Number(premi) <= 0) e.premiBulanan = 'Premi berupa angka rupiah tanpa titik, lebih dari 0.'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.tanggalMulai)) e.tanggalMulai = 'Pilih tanggal mulai polis.'
  if (!f.customer) e.customer = 'Pilih pelanggan.'
  return e
}

// Aturan sama dengan API: spasi/tanda hubung di nomor telepon diabaikan.
export function validatePelanggan(f) {
  const e = {}
  if (f.nama.trim().length < 3) e.nama = 'Nama minimal 3 karakter.'
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Masukkan email yang valid, mis. nama@mail.com.'
  if (!/^(\+62|62|0)\d{8,13}$/.test(f.nomorTelepon.replace(/[\s-]/g, ''))) e.nomorTelepon = 'Nomor telepon 9–15 digit, diawali 0 atau +62.'
  if (f.alamat.trim().length < 5) e.alamat = 'Alamat minimal 5 karakter.'
  return e
}

// Nomor polis berikutnya setelah nomor terakhir tahun ini, format POL-YYYY-NNNN.
export function contohNomorPolis(terakhir, tahun = new Date().getFullYear()) {
  const m = /^POL-(\d{4})-(\d+)$/.exec(terakhir || '')
  const n = m && Number(m[1]) === tahun ? Number(m[2]) + 1 : 1
  return `POL-${tahun}-${String(n).padStart(4, '0')}`
}
