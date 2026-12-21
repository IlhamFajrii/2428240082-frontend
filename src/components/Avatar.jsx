import { Icon } from './Icon'

// Warna avatar ditentukan dari kunci (nomor polis) supaya stabil; palet tanah yang kalem (clay, olive, sky, heather, kaki).
const tones = ['#c96442', '#6a8a52', '#5b88b8', '#8e7cb0', '#a8875a']

export function Avatar({ nama = '', kunci = '', size = 40, id }) {
  const initials = nama.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
  const tone = initials ? tones[[...String(kunci)].reduce((a, c) => a + c.charCodeAt(0), 0) % tones.length] : null
  return (
    <span className={`avatar${tone ? '' : ' avatar-empty'}`} aria-hidden="true"
      style={{ '--size': `${size}px`, '--tone': tone ?? undefined, viewTransitionName: id ? `avatar-${id}` : undefined }}>
      {initials || <Icon name="person" size={size * 0.55} />}
    </span>
  )
}
