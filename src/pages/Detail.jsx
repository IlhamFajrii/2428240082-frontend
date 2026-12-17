import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, errorMessage } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useToast } from '@/lib/toast'
import { Avatar } from '@/components/Avatar'
import { Icon } from '@/components/Icon'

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
    api.get(`/mahasiswa/${id}`).then(({ data }) => setM(data.data)).catch((err) => setError(errorMessage(err)))
  }, [id])

  const remove = async () => {
    setDeleting(true)
    try {
      await api.delete(`/mahasiswa/${id}`)
      dialog.current.close()
      toast(`${m.nama} dihapus`)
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
      {['NIM', 'Email', 'Jalan', 'Kota'].map((k) => <div className="group-row" key={k}><dt>{k}</dt><dd>0000000000</dd></div>)}
    </dl>
  </></div>

  const rows = [
    ['NIM', m.nim], ['Email', m.email],
    ['Jalan', m.alamat.jalan], ['Kota', m.alamat.kota],
  ]

  return (
    <div className="page narrow">
      <Link to="/" viewTransition className="back"><Icon name="back" size={18} />Mahasiswa</Link>
      <header className="profile">
        <Avatar nama={m.nama} nim={m.nim} size={112} id={m.id} />
        <h1 className="title-lg">{m.nama}</h1>
        <p className="caption">{m.jurusan}</p>
        {user && (
          <div className="profile-actions">
            <Link to={`/mahasiswa/${m.id}/edit`} viewTransition className="btn btn-secondary"><Icon name="edit" size={17} />Ubah</Link>
          </div>
        )}
      </header>

      <dl className="group">
        {rows.slice(0, 2).map(([k, v]) => <div className="group-row" key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <h2 className="group-label">Alamat</h2>
      <dl className="group">
        {rows.slice(2).map(([k, v]) => <div className="group-row" key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>

      {isAdmin ? (
        <div className="group">
          <button type="button" className="group-row danger-row" onClick={() => dialog.current.showModal()}>
            <Icon name="trash" size={18} />Hapus mahasiswa
          </button>
        </div>
      ) : (
        <p className="locked"><Icon name="lock" size={16} />{user ? 'Menghapus data hanya bisa dilakukan oleh admin.' : 'Masuk untuk mengubah data. Menghapus khusus admin.'}</p>
      )}

      <dialog ref={dialog} className="alert" aria-labelledby="del-title" closedby="any">
        <h1 id="del-title">Hapus {m.nama}?</h1>
        <p>Data NIM {m.nim} akan dihapus permanen dari server.</p>
        <form method="dialog" className="alert-actions">
          <button className="alert-btn" value="cancel" autoFocus>Batal</button>
          <button type="button" className="alert-btn danger" onClick={remove} disabled={deleting}>{deleting ? 'Menghapus…' : 'Hapus'}</button>
        </form>
      </dialog>
    </div>
  )
}
