import { useEffect, useId, useRef } from 'react'
import { announce } from '@/lib/announce'
import { Icon } from './Icon'

// Field berlabel mengambang. Hint di atas input; pesan error hanya ada di DOM (dan di aria-describedby) saat tampil.
export function Field({ label, error, hint, as = 'input', children, ...props }) {
  const id = useId()
  const ref = useRef(null)
  const Tag = as
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined

  // Error yang muncul saat field ditinggalkan diumumkan lewat live region; saat submit, fokus ke field sudah membacakannya.
  useEffect(() => {
    if (error && document.activeElement !== ref.current) announce(`${label}: Kesalahan: ${error}`)
  }, [error, label])

  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      {hint && <p id={`${id}-hint`} className="field-hint">{hint}</p>}
      <div className="field-box">
        <Tag ref={ref} id={id} placeholder=" " required={as === 'select' || undefined}
          aria-invalid={error ? 'true' : 'false'} aria-describedby={describedBy} {...props}>
          {children}
        </Tag>
        <label htmlFor={id}>{label}</label>
      </div>
      {error && (
        <p id={`${id}-error`} className="field-error">
          <Icon name="alert" size={14} role="img" aria-label="Kesalahan" aria-hidden={undefined} />{error}
        </p>
      )}
    </div>
  )
}
