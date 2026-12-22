# Direktori Polis

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-7-CA4245?logo=reactrouter&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-1-5A29E4?logo=axios&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-3-88CE02?logo=greensock&logoColor=white)
![Oxlint](https://img.shields.io/badge/Oxlint-1-F7B93E?logo=oxc&logoColor=black)
![Node.js test](https://img.shields.io/badge/node:test-built--in-339933?logo=nodedotjs&logoColor=white)

Frontend React untuk mengelola polis asuransi (topik Asuransi, sama dengan API Tugas 1): menampilkan daftar dan detail polis, menambah, mengubah, dan menghapus polis, dengan login berbasis JWT. Dibuat untuk Kuis 2, Kuis 3, dan Tugas 4 mata kuliah Pemrograman Aplikasi Web II.

Muhammad Ilham Fajri · NPM 2428240082

## Prasyarat

- Node.js 20 atau lebih baru
- Backend API Tugas 3 berjalan di `http://localhost:3000`

## Menjalankan

```bash
# 1. Backend (folder Tugas3)
npm install && npm run dev        # http://localhost:3000

# 2. Frontend (folder ini)
npm install
cp .env.example .env
npm run dev                       # http://localhost:5173
```

Akun admin: `admin@mail.com` / `admin123`. Akun biasa bisa dibuat lewat halaman Daftar.

## Skrip

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan Vite |
| `npm run build` | Build produksi ke `dist/` |
| `npm run preview` | Menjalankan hasil build |
| `npm run lint` | Pemeriksaan kode dengan Oxlint |
| `npm test` | Unit test validasi form dan tema |

## Konfigurasi

Variabel di `.env` (contoh di `.env.example`):

| Variabel | Keterangan |
|---|---|
| `VITE_APP_NAME` | Nama aplikasi di header |
| `VITE_API_URL` | Prefix API yang dipanggil axios |
| `VITE_API_TARGET` | Alamat backend untuk proxy `/api` |
| `VITE_PORT` | Port server pengembangan |
| `VITE_NAMA`, `VITE_NPM` | Identitas mahasiswa yang tampil di setiap halaman |

## Struktur

```
src/
├── components/   Layout, Field, Avatar, Icon, ProtectedRoute
├── lib/          api (axios), auth (JWT), validate, format (rupiah, tanggal), theme, toast
└── pages/        Home, Detail, PolisForm, Pelanggan, PelangganForm, Login, Register, NotFound
```

## Pemetaan tugas

| Tugas | Lokasi |
|---|---|
| Kuis 2: Vite, routing, `.env`, `vite.config` | `vite.config.js` (alias `@`, port dan proxy `/api` dari `.env`), `src/App.jsx` (react-router), `.env.example` |
| Kuis 2: tampil data API | `src/pages/Home.jsx`, `src/pages/Detail.jsx` |
| Kuis 3: form register dan validasi | `src/pages/Register.jsx`, `src/lib/validate.js` |
| Kuis 3: form polis dengan pilihan pelanggan, dan form pelanggan | `src/pages/PolisForm.jsx` (buka "Lihat state form"), `src/pages/PelangganForm.jsx` |
| Tugas 4: login, simpan dan kirim JWT | `src/lib/auth.jsx` (localStorage), `src/lib/api.js` (interceptor axios `Authorization: Bearer`) |
| Tugas 4: halaman wajib login | `src/components/ProtectedRoute.jsx` (`/polis/baru`, `/polis/:id/edit`) |
| Tugas 4: daftar pelanggan, ubah, hapus khusus admin | `src/pages/Pelanggan.jsx` (`/pelanggan`, wajib login; tombol Hapus hanya untuk admin dan pelanggan tanpa polis) |
| Tugas 4: CRUD, hapus khusus admin | Tombol Hapus di halaman Detail hanya muncul untuk role `admin`, dan server menolak permintaan lain dengan 403 |

## Tampilan

Latar warna gading dengan teks gelap, judul memadukan Hanken Grotesk dan Source Serif 4 (font disimpan sendiri di `public/fonts`). Navigasi berbentuk pil dan kartu datar bergaris tipis. Daftar polis bisa dicari berdasarkan nomor polis, nama pelanggan, atau jenis asuransi. Jenis asuransi diambil dari collection `jenisAsuransi`, dan jenis baru bisa ditambahkan langsung dari form polis. Detail polis menampilkan data pelanggan (nama, email, nomor telepon, alamat) dari collection `pelanggan`. Premi tampil dalam format rupiah dan tanggal mulai diformat tanpa bergeser zona waktu.

Animasi memakai GSAP ScrollTrigger dan View Transitions API: judul muncul dari blur, kalimat menyala kata demi kata saat digulir, avatar berpindah dari daftar ke halaman detail, form bergetar saat login gagal, dan notifikasi muncul berbentuk kapsul. Semua animasi dimatikan bila sistem meminta `prefers-reduced-motion`.

Mode terang dan gelap mengikuti pengaturan sistem. Tombol matahari/bulan di navigasi menggantinya, dan pilihan disimpan di localStorage (`src/lib/theme.js`).

## Aksesibilitas dan keamanan

- Warna memakai `light-dark()` dengan `<meta name="color-scheme">`
- Pesan validasi diumumkan ke pembaca layar lewat live region
- Konfirmasi hapus memakai `<dialog>` bawaan browser, notifikasi memakai `popover="manual"`
- Skeleton loading ditandai `aria-busy`, dan fokus pindah ke judul setiap ganti halaman
- Header keamanan dipasang di backend serta dev server Vite
