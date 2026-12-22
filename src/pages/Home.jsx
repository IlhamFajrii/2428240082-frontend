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
import { announce } from '@/lib/announce'
import { useToast } from '@/lib/toast'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const LIMIT = 20
const fetchPage = (q, page) => api.get('/polis', { params: { q: q.trim() || undefined, page, limit: LIMIT } }).then((r) => r.data)
const STATEMENT = 'Setiap polis mencantumkan nama pemegang, jenis asuransi, premi bulanan, dan tanggal mulai perlindungan. Kalau ada data yang perlu diubah, masuk ke akun Anda untuk memperbaruinya.'

export default function Home() {
  const { user } = useAuth()
  const [q, setQ] = useState('')
  const toast = useToast()
  const [state, setState] = useState({ status: 'loading', data: [], total: 0, page: 1 })
  const [reload, setReload] = useState(0)
  const [more, setMore] = useState(false)
  const query = useRef(0) // naik setiap pencarian baru, supaya hasil "muat lagi" yang basi dibuang
  const root = useRef(null)
  const animatedOnce = useRef(false)
  const [slow, setSlow] = useState(false)

  // Status pemuatan diumumkan lewat elemen role="status" yang sudah ada sebelum skeleton tampil.
  useEffect(() => {
    if (state.status !== 'loading') return
    const t = setTimeout(() => setSlow(true), 100)
    return () => { clearTimeout(t); setSlow(false) }
  }, [state.status])
  const status = state.status === 'loading' && slow ? 'Memuat data polis…' : ''

  useEffect(() => {
    const id = ++query.current
    const t = setTimeout(async () => {
      try {
        const d = await fetchPage(q, 1)
        if (id === query.current) setState({ status: 'ready', data: d.data, total: d.total, page: d.page })
      } catch (err) {
        if (id === query.current) setState({ status: 'error', data: [], total: 0, page: 1, message: errorMessage(err) })
      }
    }, q ? 250 : 0)
    return () => clearTimeout(t)
  }, [q, reload])

  const loadMore = async () => {
    const id = query.current
    setMore(true)
    try {
      const d = await fetchPage(q, state.page + 1)
      if (id !== query.current) return
      setState((s) => ({ ...s, data: [...s.data, ...d.data], total: d.total, page: d.page }))
      announce(`${d.data.length} polis lagi dimuat`, 50)
    } catch (err) {
      toast(errorMessage(err), 'error')
    } finally {
      setMore(false)
    }
  }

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
            <span className="hero-line display-sans">Perlindungan untuk Anda dan keluarga.</span>{' '}
            <span className="hero-line display-serif">Premi dihitung per bulan, dan rincian polis bisa Anda lihat kapan saja.</span>
          </h1>
          <p className="hero-sub">Sudah punya polis? Cari dengan nomor polis, nama pemegang, atau jenis asuransinya.</p>
          <div className="hero-actions">
            <a href="#daftar" className="btn btn-primary">Cari polis</a>
            <Link to="/polis/baru" viewTransition className="btn btn-link">Buat polis baru <Icon name="chevron" size={16} /></Link>
          </div>
        </div>
      </section>

      <section className="statement" aria-label="Tentang polis">
        <p>{STATEMENT.split(' ').map((w, i) => <span className="word" key={i}>{w} </span>)}</p>
      </section>

      <section id="daftar" className="section">
        <div className="list-head">
          <div>
            <h2 className="title">Daftar polis</h2>
            <p className="caption">
              {state.status === 'ready' ? (state.total > state.data.length ? `${state.data.length} dari ${state.total} polis` : `${state.total} polis`) : 'Memuat polis…'}
              {!user && ' · Masuk untuk membuat polis'}
            </p>
          </div>
          <label className="search">
            <Icon name="search" size={17} />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nomor polis atau nama" aria-label="Cari polis" />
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
            <p className="empty-title">Daftar polis belum bisa dimuat</p>
            <p className="caption">{state.message}</p>
            <button className="btn btn-secondary" onClick={() => { setState({ status: 'loading', data: [], total: 0, page: 1 }); setReload((n) => n + 1) }}>Coba lagi</button>
          </div>
        )}

        {state.status === 'ready' && (state.data.length ? (
          <ul className="list">
            {state.data.map((m) => (
              <li key={m.id}>
                <Link to={`/polis/${m.id}`} viewTransition className="row">
                  <Avatar nama={m.customer?.nama} kunci={m.nomorPolis} id={m.id} />
                  <span className="row-main">
                    <span className="row-title">{m.customer?.nama ?? 'Pemegang polis tidak ditemukan'}</span>
                    <span className="row-sub">{m.nomorPolis} · {judulJenis(m.jenis)}</span>
                  </span>
                  <span className="row-meta">{rupiah(m.premiBulanan)}/bln</span>
                  <Icon name="chevron" size={17} className="row-chevron" />
                </Link>
              </li>
            ))}
          </ul>
        ) : null)}
        {state.status === 'ready' && state.data.length < state.total && (
          <div className="load-more">
            <button type="button" className="btn btn-secondary" onClick={loadMore} disabled={more}>
              {more ? 'Memuat…' : `Muat lebih banyak (${state.total - state.data.length} lagi)`}
            </button>
          </div>
        )}
        {state.status === 'ready' && !state.data.length && (
          <div className="empty">
            <p className="empty-title">{q ? `Polis “${q}” tidak ditemukan` : 'Belum ada polis'}</p>
            <p className="caption">{q ? 'Periksa lagi nomor polisnya, atau cari dengan nama pemegang.' : 'Buat polis pertama untuk memulai perlindungan.'}</p>
            {!q && <Link to="/polis/baru" viewTransition className="btn btn-primary">Buat polis baru</Link>}
          </div>
        )}
      </section>
    </div>
  )
}
