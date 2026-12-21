import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { api, errorMessage } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { Avatar } from '@/components/Avatar'
import { Icon } from '@/components/Icon'
import { rupiah, judulJenis } from '@/lib/format'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const STATEMENT = 'Siapa pun dapat melihat daftar polis. Untuk menambah atau mengubah polis, silakan masuk ke akun Anda. Penghapusan polis hanya dapat dilakukan oleh admin.'

export default function Home() {
  const { user } = useAuth()
  const [q, setQ] = useState('')
  const [state, setState] = useState({ status: 'loading', data: [] })
  const [reload, setReload] = useState(0)
  const root = useRef(null)
  const animatedOnce = useRef(false)
  const [status, setStatus] = useState('')

  // Status pemuatan diumumkan lewat elemen role="status" yang sudah ada sebelum skeleton tampil.
  useEffect(() => {
    if (state.status !== 'loading') return setStatus('')
    const t = setTimeout(() => setStatus('Memuat data polis…'), 100)
    return () => clearTimeout(t)
  }, [state.status])

  useEffect(() => {
    let cancelled = false
    const t = setTimeout(async () => {
      try {
        // shortcut: ambil halaman pertama dengan limit maksimal API (50), tambah tombol halaman bila data lebih banyak.
        const { data } = await api.get('/polis', { params: { q: q.trim() || undefined, limit: 50 } })
        if (!cancelled) setState({ status: 'ready', data: data.data, total: data.total ?? data.data.length })
      } catch (err) {
        if (!cancelled) setState({ status: 'error', data: [], message: errorMessage(err) })
      }
    }, q ? 250 : 0)
    return () => { cancelled = true; clearTimeout(t) }
  }, [q, reload])

  // Momen utama: judul muncul dari blur, lalu kalimat pernyataan menyala kata demi kata mengikuti gulir.
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.hero-line', { opacity: 0, filter: 'blur(12px)', duration: 1.1, ease: 'expo.out', stagger: 0.14 })
      gsap.from('.hero-sub, .hero-actions', { y: 16, opacity: 0, duration: 0.9, ease: 'expo.out', delay: 0.35, stagger: 0.08 })
      gsap.to('.hero-copy', {
        scale: 0.92, opacity: 0.25, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      })
      gsap.fromTo('.statement .word', { opacity: 0.16 }, {
        opacity: 1, ease: 'none', stagger: 0.1,
        scrollTrigger: { trigger: '.statement', start: 'top 80%', end: 'bottom 45%', scrub: 0.6 },
      })
    })
  }, { scope: root })

  // Baris daftar masuk berurutan, hanya saat data pertama kali tampil.
  useGSAP(() => {
    if (state.status !== 'ready' || animatedOnce.current || !state.data.length) return
    animatedOnce.current = true
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.row', { y: 18, opacity: 0, duration: 0.7, ease: 'expo.out', stagger: { each: 0.05, amount: 0.4 },
        scrollTrigger: { trigger: '.list', start: 'top 92%', once: true } })
    })
  }, { scope: root, dependencies: [state.status] })

  return (
    <div ref={root}>
      <section className="hero">
        <div className="hero-copy">
          <h1 className="display">
            <span className="hero-line display-sans">Semua polis asuransi dalam satu tempat.</span>{' '}
            <span className="hero-line display-serif">Pelanggan, premi, dan tanggal mulai tercatat rapi, dan hanya dapat dikelola oleh pengguna yang sudah masuk.</span>
          </h1>
          <p className="hero-sub">Cari berdasarkan nomor polis, nama pelanggan, atau jenis asuransi.</p>
          <div className="hero-actions">
            <a href="#daftar" className="btn btn-primary">Lihat daftar</a>
            <Link to="/polis/baru" viewTransition className="btn btn-link">Tambah polis <Icon name="chevron" size={16} /></Link>
          </div>
        </div>
      </section>

      <section className="statement" aria-label="Tentang data">
        <p>{STATEMENT.split(' ').map((w, i) => <span className="word" key={i}>{w} </span>)}</p>
      </section>

      <section id="daftar" className="section">
        <div className="list-head">
          <div>
            <h2 className="title">Polis</h2>
            <p className="caption">
              {state.status === 'ready' ? (state.total > state.data.length ? `${state.data.length} dari ${state.total} data` : `${state.total} data`) : 'Memuat data…'}
              {!user && ' · Masuk untuk menambah data'}
            </p>
          </div>
          <label className="search">
            <Icon name="search" size={17} />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari" aria-label="Cari polis" />
          </label>
        </div>

        <p role="status" className="visually-hidden">{status}</p>
        {state.status === 'loading' && (
          <ul className="list skeleton" aria-busy="true" inert aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <li key={i}>
                <span className="row">
                  <span className="avatar" style={{ '--size': '40px' }} />
                  <span className="row-main">
                    <span className="row-title">Nama pelanggan</span>
                    <span className="row-sub">POL-2026-0000 · Kesehatan</span>
                  </span>
                  <span className="row-meta">Rp 000.000</span>
                </span>
              </li>
            ))}
          </ul>
        )}

        {state.status === 'error' && (
          <div className="empty">
            <Icon name="alert" size={28} />
            <p className="empty-title">Data belum bisa dimuat</p>
            <p className="caption">{state.message}</p>
            <button className="btn btn-secondary" onClick={() => { setState({ status: 'loading', data: [] }); setReload((n) => n + 1) }}>Coba lagi</button>
          </div>
        )}

        {state.status === 'ready' && (state.data.length ? (
          <ul className="list">
            {state.data.map((m) => (
              <li key={m.id}>
                <Link to={`/polis/${m.id}`} viewTransition className="row">
                  <Avatar nama={m.customer?.nama} kunci={m.nomorPolis} id={m.id} />
                  <span className="row-main">
                    <span className="row-title">{m.customer?.nama ?? 'Pelanggan tidak ditemukan'}</span>
                    <span className="row-sub">{m.nomorPolis} · {judulJenis(m.jenis)}</span>
                  </span>
                  <span className="row-meta">{rupiah(m.premiBulanan)}/bln</span>
                  <Icon name="chevron" size={17} className="row-chevron" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty">
            <p className="empty-title">{q ? `Tidak ada hasil untuk “${q}”` : 'Belum ada data polis'}</p>
            <p className="caption">{q ? 'Coba kata kunci lain, misalnya jenis asuransi.' : 'Data pertama bisa kamu tambahkan sekarang.'}</p>
            {!q && <Link to="/polis/baru" viewTransition className="btn btn-primary">Tambah polis</Link>}
          </div>
        ))}
      </section>
    </div>
  )
}
