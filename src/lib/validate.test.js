import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validateRegister, validatePolis, validatePelanggan, contohNomorPolis } from './validate.js'

test('register', () => {
  assert.deepEqual(validateRegister({ nama: 'Ilham', email: 'a@b.co', password: 'abc123', konfirmasi: 'abc123' }), {})
  const e = validateRegister({ nama: 'I', email: 'x', password: 'abcdef', konfirmasi: 'z' })
  assert.deepEqual(Object.keys(e), ['nama', 'email', 'password', 'konfirmasi'])
})

test('polis merujuk pelanggan', () => {
  const ok = { nomorPolis: 'POL-2026-0001', jenis: 'kesehatan', premiBulanan: '350000', tanggalMulai: '2026-01-01', customer: '665f1c2a9b1e8a0012345678' }
  assert.deepEqual(validatePolis(ok), {})
  assert.deepEqual(validatePolis({ ...ok, premiBulanan: 350000 }), {})
  assert.equal(validatePolis({ ...ok, customer: '' }).customer, 'Pilih pelanggan.')
  assert.ok(validatePolis({ ...ok, premiBulanan: '350.000' }).premiBulanan)
  assert.ok(validatePolis({ ...ok, jenis: '' }).jenis)
})

test('pelanggan', () => {
  const ok = { nama: 'Andi Wijaya', email: 'a@b.co', nomorTelepon: '0812-3456 7890', alamat: 'Jl. Merdeka 1' }
  assert.deepEqual(validatePelanggan(ok), {})
  assert.deepEqual(validatePelanggan({ ...ok, nomorTelepon: '+6281234567890' }), {})
  assert.deepEqual(Object.keys(validatePelanggan({ nama: 'A', email: 'x', nomorTelepon: '123', alamat: '' })), ['nama', 'email', 'nomorTelepon', 'alamat'])
})

test('format tanggal tidak bergeser zona waktu', async () => {
  const { tanggal, rupiah } = await import('./format.js')
  assert.equal(tanggal('2026-01-01'), '1 Januari 2026')
  assert.match(rupiah(350000), /^Rp\s?350\.000$/)
})

test('contoh nomor polis berikutnya', () => {
  assert.equal(contohNomorPolis('POL-2026-0007', 2026), 'POL-2026-0008')
  assert.equal(contohNomorPolis('POL-2025-0042', 2026), 'POL-2026-0001') // ganti tahun, mulai dari 1
  assert.equal(contohNomorPolis(undefined, 2026), 'POL-2026-0001')
  assert.equal(contohNomorPolis('ABC-123', 2026), 'POL-2026-0001')
  assert.deepEqual(validatePolis({ nomorPolis: contohNomorPolis('POL-2026-9999', 2026) }).nomorPolis, undefined)
})
