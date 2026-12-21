import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, errorMessage } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useToast } from '@/lib/toast'
import { Avatar } from '@/components/Avatar'
import { Icon } from '@/components/Icon'
import { rupiah, tanggal, judulJenis } from '@/lib/format'

export default function Detail() {
  const { id } = useParams()
  const { user, isAdmin } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const dialog = useRef(null)
  const [m, setM] = useState(null)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    api.get(`/polis/${id}`).then(({ data }) => setM(data.data)).catch((err) => setError(errorMessage(err)))
  }, [id])

  const remove = async () => {
    setDeleting(true)
    try {
      await api.delete(`/polis/${id}`)
      dialog.current.close()
      toast(`Polis ${m.nomorPolis} dihapus`)
      navigate('/', { viewTransition: true })
    } catch (err) {
      setDeleting(false)
      dialog.current.close()
      toast(errorMessage(err), 'error')
    }
  }

  if (error) return (
    <div className="page narrow empty">
      <p className="empty-title">{error}</p>
      <Link to="/" viewTransition className="btn btn-secondary">Kembali ke daftar</Link>
    </div>
  )
  if (!m) return <div className="page narrow"><>
    <p role="status" className="visually-hidden">Memuat data…</p>
    <dl className="group skeleton" aria-busy="true" inert aria-hidden="true">
      {['Nomor polis', 'Premi', 'Nama', 'Email'].map((k) => <div className="group-row" key={k}><dt>{k}</dt><dd>0000000000</dd></div>)}
    </dl>
  </></div>

  const c = m.customer ?? { nama: 'Pelanggan tidak ditemukan' }
  const rows = [
    ['Nomor polis', m.nomorPolis], ['Jenis', judulJenis(m.jenis)],
    ['Premi bulanan', rupiah(m.premiBulanan)], ['Tanggal mulai', tanggal(m.tanggalMulai)],
    ['Nama', c.nama], ['Email', c.email], ['Nomor telepon', c.nomorTelepon], ['Alamat', c.alamat],
  ]

  return (
    <div className="page narrow">
      <Link to="/" viewTransition className="back"><Icon name="back" size={18} />Polis</Link>
      <header className="profile">
        <Avatar nama={c.nama} kunci={m.nomorPolis} size={112} id={m.id} />
        <h1 className="title-lg">{c.nama}</h1>
        <p className="caption">{m.nomorPolis} · Asuransi {m.jenis}</p>
        {user && (
          <div className="profile-actions">
            <Link to={`/polis/${m.id}/edit`} viewTransition className="btn btn-secondary"><Icon name="edit" size={17} />Ubah</Link>
          </div>
        )}
      </header>

      <dl className="group">
        {rows.slice(0, 4).map(([k, v]) => <div className="group-row" key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <h2 className="group-label">Pelanggan</h2>
      <dl className="group">
        {rows.slice(4).map(([k, v]) => <div className="group-row" key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      {user && m.customer && (
        <Link to={`/pelanggan/${m.customer.id}/edit`} state={{ from: `/polis/${m.id}` }} viewTransition className="btn btn-link">
          Ubah data pelanggan <Icon name="chevron" size={16} />
        </Link>
      )}

      {isAdmin ? (
        <div className="group">
          <button type="button" className="group-row danger-row" onClick={() => dialog.current.showModal()}>
            <Icon name="trash" size={18} />Hapus polis
          </button>
        </div>
      ) : (
        <p className="locked"><Icon name="lock" size={16} />{user ? 'Menghapus data hanya bisa dilakukan oleh admin.' : 'Masuk untuk mengubah data. Menghapus khusus admin.'}</p>
      )}

      <dialog ref={dialog} className="alert" aria-labelledby="del-title" closedby="any">
        <h1 id="del-title">Hapus polis {m.nomorPolis}?</h1>
        <p>Polis milik {c.nama} akan dihapus permanen dari server. Data pelanggan tetap disimpan.</p>
        <form method="dialog" className="alert-actions">
          <button className="alert-btn" value="cancel" autoFocus>Batal</button>
          <button type="button" className="alert-btn danger" onClick={remove} disabled={deleting}>{deleting ? 'Menghapus…' : 'Hapus'}</button>
        </form>
      </dialog>
    </div>
  )
}
