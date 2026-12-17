import { test } from 'node:test'
import assert from 'node:assert/strict'
import { nextStored } from './theme.js'

test('toggle dua keadaan mengikuti dark-mode-toggle', () => {
  assert.equal(nextStored(null, false), 'dark')    // sistem terang -> simpan gelap
  assert.equal(nextStored('dark', false), null)    // kembali ke sistem
  assert.equal(nextStored(null, true), 'light')    // sistem gelap -> simpan terang
  assert.equal(nextStored('dark', true), 'light')  // override yang kebetulan sama dengan sistem tetap dihormati
})
