const KEY = 'color-scheme'
const meta = () => document.querySelector('meta[name="color-scheme"]')

// Dua keadaan: pilih kebalikan dari yang tampil;
// bila itu sama dengan sistem, hapus override supaya kembali mengikuti sistem.
export function nextStored(stored, systemDark) {
  const rendered = stored ?? (systemDark ? 'dark' : 'light')
  const target = rendered === 'dark' ? 'light' : 'dark'
  return target === (systemDark ? 'dark' : 'light') ? null : target
}

function apply(value) {
  try { if (value) localStorage.setItem(KEY, value); else localStorage.removeItem(KEY) } catch { /* tetap diterapkan walau tak bisa disimpan */ }
  meta().content = value ?? 'light dark'
}

// Lingkaran tema baru meluas dari tombol yang diklik.
export function toggleTheme(event) {
  let stored = null
  try { stored = localStorage.getItem(KEY) } catch { /* abaikan */ }
  const value = nextStored(stored, matchMedia('(prefers-color-scheme: dark)').matches)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reduce) return apply(value)

  const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
  const x = left + width / 2, y = top + height / 2
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  const root = document.documentElement
  root.classList.add('theme-vt')
  const vt = document.startViewTransition(() => apply(value))
  vt.ready.then(() => {
    root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 750, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' })
    root.animate({ transform: ['scale(1)', 'scale(0.96)'], filter: ['blur(0px)', 'blur(6px)'] },
      { duration: 750, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-old(root)' })
  })
  vt.finished.finally(() => root.classList.remove('theme-vt'))
}

// Sinkron bila diubah dari tab lain.
if (typeof window !== 'undefined') window.addEventListener('storage', (e) => { if (e.key === KEY) meta().content = e.newValue ?? 'light dark' })
