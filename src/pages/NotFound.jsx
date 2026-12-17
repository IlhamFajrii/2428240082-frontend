import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="page narrow empty tall">
      <h1 className="title-lg">Halaman tidak ditemukan.</h1>
      <p className="caption">Alamat ini tidak ada di Direktori Mahasiswa.</p>
      <Link to="/" viewTransition className="btn btn-primary">Ke beranda</Link>
    </div>
  )
}
