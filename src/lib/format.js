export const JENIS = ['kesehatan', 'jiwa', 'kendaraan', 'properti', 'perjalanan']

const idr = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })
const tgl = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'UTC' })

export const rupiah = (n) => idr.format(n)
// "YYYY-MM-DD" diurai sebagai tengah malam UTC; diformat di UTC juga supaya tanggal kalender tidak bergeser zona waktu.
export const tanggal = (iso) => tgl.format(new Date(iso))
export const judulJenis = (j) => j && j[0].toUpperCase() + j.slice(1)
