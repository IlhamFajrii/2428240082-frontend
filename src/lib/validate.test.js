import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validateRegister, validateMahasiswa } from './validate.js'

test('register', () => {
  assert.deepEqual(validateRegister({ nama: 'Ilham', email: 'a@b.co', password: 'abc123', konfirmasi: 'abc123' }), {})
  const e = validateRegister({ nama: 'I', email: 'x', password: 'abcdef', konfirmasi: 'z' })
  assert.deepEqual(Object.keys(e), ['nama', 'email', 'password', 'konfirmasi'])
})

test('mahasiswa dengan alamat bersarang', () => {
  const ok = { nim: '2428240082', nama: 'Ilham', jurusan: 'Informatika', email: 'a@b.co', alamat: { jalan: 'Jl. Kenanga 2', kota: 'Metro' } }
  assert.deepEqual(validateMahasiswa(ok), {})
  assert.equal(validateMahasiswa({ ...ok, alamat: { ...ok.alamat, kota: '' } })['alamat.kota'], 'Kota wajib diisi.')
  assert.equal(validateMahasiswa({ ...ok, alamat: { ...ok.alamat, kota: 'M3tro' } })['alamat.kota'], 'Nama kota hanya berisi huruf.')
})
