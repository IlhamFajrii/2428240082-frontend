// Satu live region untuk seluruh halaman.
let region
let timer
let last = ''

export function mountAnnouncer() {
  if (region) return
  const label = Object.assign(document.createElement('p'), { className: 'visually-hidden', textContent: 'Pengumuman pembaca layar' })
  region = Object.assign(document.createElement('div'), { className: 'visually-hidden' })
  region.setAttribute('aria-live', 'polite')
  document.body.append(label, region)
}

// Diumumkan sedikit terlambat supaya tidak menimpa pembacaan field berikutnya.
export function announce(message, delay = 500) {
  clearTimeout(timer)
  timer = setTimeout(() => {
    if (document.ariaNotify) return document.ariaNotify(message)
    if (message === last) message += '\u00A0' // VoiceOver melewati pesan yang sama persis
    last = message
    region.textContent = message
  }, delay)
}
