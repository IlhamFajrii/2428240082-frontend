import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, errorMessage } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useToast } from '@/lib/toast'
import { Avatar } from '@/components/Avatar'
import { Icon } from '@/components/Icon'

export default function Pelanggan() {
  const { isAdmin } = useAuth()
  const toast = useToast()
  const dialog = useRef(null)
  const heading = useRef(null)
  const [state, setState] = useState({ status: 'loading', data: [] })
  const [target, setTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    api.get('/pelanggan')
      .then(({ data }) => setState({ status: 'ready', data: data.data }))
      .catch((err) => setState({ status: 'error', data: [], message: errorMessage(err) }))
  }, [])

  const ask = (p) => { setTarget(p); dialog.current.showModal() }

  const remove = async () => {
    setDeleting(true)
    try {
      await api.delete(`/pelanggan/${target.id}`)
      setState((s) => ({ ...s, data: s.data.filter((p) => p.id !== target.id) }))
      toast(`Pelanggan ${target.nama} dihapus`)
      dialog.current.close()
      // Tombol pemicu ikut hilang, jadi fokus dipindah ke judul supaya tidak jatuh ke <body>.
      heading.current.focus()
    } catch (err) {
      dialog.current.close()
      toast(errorMessage(err), 'error')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="page narrow">
      <Link to="/" viewTransition className="back"><Icon name="back" size={18} />Polis</Link>
      <div className="list-head">
        <div>
          <h1 className="title-lg" ref={heading} tabIndex={-1}>Pelanggan</h1>
          <p className="caption">
            {state.status === 'ready' ? `${state.data.length} data` : 'Memuat data…'}
            {' · '}Pelanggan yang masih punya polis tidak bisa dihapus.
          </p>
        </div>
        <Link to="/pelanggan/baru" state={{ from: '/pelanggan' }} viewTransition className="btn btn-primary">Tambah</Link>
      </div>

      {state.status === 'loading' && <p role="status" className="caption">Memuat data pelanggan…</p>}
      {state.status === 'error' && <p className="form-error" role="alert"><Icon name="alert" size={18} />{state.message}</p>}
      {state.status === 'ready' && (
        <ul className="list">
          {state.data.map((p) => (
            <li key={p.id}>
              <div className="row">
                <Avatar nama={p.nama} kunci={p.email} />
                <span className="row-main">
                  <span className="row-title">{p.nama}</span>
                  <span className="row-sub">{p.email} · {p.nomorTelepon}</span>
                </span>
                <span className="row-meta">{p.jumlahPolis} polis</span>
                <span className="row-actions">
                  <Link to={`/pelanggan/${p.id}/edit`} state={{ from: '/pelanggan' }} viewTransition className="icon-btn" aria-label={`Ubah ${p.nama}`} title="Ubah">
                    <Icon name="edit" size={17} />
                  </Link>
                  {/* Server tetap menolak selain admin (403) dan pelanggan yang masih punya polis (409). */}
                  {isAdmin && !p.jumlahPolis && (
                    <button type="button" className="icon-btn danger-icon" onClick={() => ask(p)} aria-label={`Hapus ${p.nama}`} title="Hapus">
                      <Icon name="trash" size={17} />
                    </button>
                  )}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      {!isAdmin && <p className="locked"><Icon name="lock" size={16} />Menghapus pelanggan hanya bisa dilakukan oleh admin.</p>}

      <dialog ref={dialog} className="alert" aria-labelledby="del-title" closedby="any">
        <h1 id="del-title">Hapus pelanggan {target?.nama}?</h1>
        <p>Data pelanggan akan dihapus permanen dari server.</p>
        <form method="dialog" className="alert-actions">
          <button className="alert-btn" value="cancel" autoFocus>Batal</button>
          <button type="button" className="alert-btn danger" onClick={remove} disabled={deleting}>{deleting ? 'Menghapus…' : 'Hapus'}</button>
        </form>
      </dialog>
    </div>
  )
}
