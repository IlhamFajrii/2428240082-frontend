import { useEffect, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/lib/auth'
import { mountAnnouncer } from '@/lib/announce'
import { toggleTheme } from '@/lib/theme'
import { Icon } from './Icon'

const NAMA = import.meta.env.VITE_NAMA
const NPM = import.meta.env.VITE_NPM
const APP = import.meta.env.VITE_APP_NAME

export function Layout() {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const main = useRef(null)
  const firstRender = useRef(true)

  useEffect(mountAnnouncer, [])

  // View transition tidak memindahkan fokus: arahkan ke judul halaman baru supaya pembaca layar tahu konteksnya.
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return }
    const target = main.current.querySelector('h1') || main.current
    target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return (
    <>
      <a href="#main" className="skip">Lewati ke konten</a>
      <header className="nav">
        <div className="nav-inner">
          <nav className="nav-links" aria-label="Utama">
            <NavLink to="/" end viewTransition>Beranda</NavLink>
            <NavLink to="/polis/baru" viewTransition>Tambah</NavLink>
            {user && <NavLink to="/pelanggan" end viewTransition>Pelanggan</NavLink>}
            {!user && <NavLink to="/register" viewTransition>Buat akun</NavLink>}
          </nav>
          <Link to="/" viewTransition className="wordmark">{APP}</Link>
          <div className="nav-end">
            {/* Kedua ikon ada di markup; CSS menyembunyikan yang tidak aktif, jadi tetap benar tanpa JS saat sistem berubah. */}
            <button type="button" className="icon-btn theme-btn" onClick={toggleTheme}>
              <span className="when-light"><Icon name="sun" size={18} /><span className="visually-hidden">Ganti ke mode gelap</span></span>
              <span className="when-dark"><Icon name="moon" size={18} /><span className="visually-hidden">Ganti ke mode terang</span></span>
            </button>
            <span className="identity">
              <span className="identity-name">{NAMA}</span>
              <span className="identity-npm">NPM {NPM}</span>
            </span>
            {user ? (
              <span className="account">
                <span className="account-name">{user.nama}{isAdmin && <span className="badge">Admin</span>}</span>
                <button type="button" className="icon-btn" onClick={() => { logout(); navigate('/', { viewTransition: true }) }} aria-label="Keluar" title="Keluar">
                  <Icon name="logout" size={18} />
                </button>
              </span>
            ) : (
              <Link to="/login" viewTransition className="nav-login">Masuk</Link>
            )}
          </div>
        </div>
      </header>
      <main id="main" ref={main}>
        <Outlet />
      </main>
      <footer className="footer">
        <div className="footer-inner">
          <span>{APP} · Kuis 2, Kuis 3 &amp; Tugas 4 PAW II</span>
          <span>{NAMA} · NPM {NPM}</span>
        </div>
      </footer>
    </>
  )
}
