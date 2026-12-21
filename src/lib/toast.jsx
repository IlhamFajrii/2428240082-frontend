import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { Icon } from '@/components/Icon'
import { announce } from './announce'

const ToastContext = createContext(() => {})
const supportsPopover = typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'popover')

// Kapsul yang mengembang dari titik. popover="manual" supaya berada di top layer tanpa light-dismiss.
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)
  const host = useRef(null)
  const pill = useRef(null)
  const timer = useRef()

  const dismiss = useCallback(() => { clearTimeout(timer.current); setToast(null) }, [])
  // Function expression bernama supaya bisa memanggil dirinya sendiri.
  const schedule = useCallback(function schedule() {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      // Tunda penutupan selama fokus masih di dalam toast.
      if (host.current?.contains(document.activeElement)) return schedule()
      setToast(null)
    }, 4000)
  }, [])

  const show = useCallback((message, tone = 'ok') => {
    setToast({ message, tone, id: Date.now() })
    announce(message, 50)
    schedule()
  }, [schedule])

  useEffect(() => {
    if (!supportsPopover || !host.current) return
    if (toast && !host.current.matches(':popover-open')) host.current.showPopover()
    if (!toast && host.current.matches(':popover-open')) host.current.hidePopover()
  }, [toast])

  useGSAP(() => {
    if (!toast) return
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline()
        .fromTo(pill.current, { width: 44, y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'expo.out' })
        .to(pill.current, { width: 'auto', duration: 0.55, ease: 'expo.out' }, '-=0.1')
        .fromTo(pill.current.querySelector('.toast-text'), { opacity: 0, filter: 'blur(6px)' }, { opacity: 1, filter: 'blur(0px)', duration: 0.4 }, '-=0.35')
    })
  }, { dependencies: [toast?.id] })

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div ref={host} className="toast-host" popover="manual" role="region" aria-label="Notifikasi">
        {toast && (
          <div ref={pill} key={toast.id} className={`toast toast-${toast.tone}`}>
            <Icon name={toast.tone === 'ok' ? 'check' : 'alert'} />
            <span className="toast-text">{toast.message}</span>
            <button type="button" className="toast-close" onClick={dismiss} aria-label="Tutup notifikasi"><Icon name="close" size={16} /></button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
