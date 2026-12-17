import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, errorMessage } from '@/lib/api'
import { useToast } from '@/lib/toast'
import { validateMahasiswa } from '@/lib/validate'
import { Field } from '@/components/Field'
import { Avatar } from '@/components/Avatar'
import { Icon } from '@/components/Icon'

const EMPTY = { nim: '', nama: '', jurusan: '', email: '', alamat: { jalan: '', kota: '' } }
const JURUSAN = ['Informatika', 'Sistem Informasi', 'Teknik Komputer', 'Manajemen Informatika', 'Pendidikan Teknologi Informasi']

// Ambil nilai bersarang dengan path "alamat.kota".
const get = (obj, path) => path.split('.').reduce((o, k) => o?.[k], obj)

export default function MahasiswaForm() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const toast = useToast()
  const [form, setForm] = useState(EMPTY)
  const [touched, setTouched] = useState({})
  const [serverErrors, setServerErrors] = useState({})
  const [status, setStatus] = useState(editing ? 'loading' : 'idle')
  const [formError, setFormError] = useState('')

  useEffect(() => {
    if (!editing) return
    api.get(`/mahasiswa/${id}`)
      .then(({ data }) => { const { id: _, ...rest } = data.data; setForm(rest); setStatus('idle') })
      .catch((err) => { setFormError(errorMessage(err)); setStatus('idle') })
  }, [id, editing])

  const clientErrors = validateMahasiswa(form)
  const errors = { ...clientErrors, ...serverErrors }
  const errorFor = (name) => (touched[name] || touched._submit) && errors[name]

  // Satu handler untuk field biasa dan bersarang: name="alamat.kota" mengubah form.alamat.kota.
  const onChange = (e) => {
    const { name, value } = e.target
    setServerErrors(({ [name]: _, ...rest }) => rest)
    setForm((f) => {
      if (!name.includes('.')) return { ...f, [name]: value }
      const [parent, child] = name.split('.')
      return { ...f, [parent]: { ...f[parent], [child]: value } }
    })
  }
  // Jangan tampilkan error saat fokus pindah ke tombol submit: baris error baru menggeser tombol dan kliknya meleset.
  const onBlur = (e) => e.relatedTarget?.type !== 'submit' && setTouched((t) => ({ ...t, [e.target.name]: true }))
  const bind = (name) => ({ name, value: get(form, name), onChange, onBlur, error: errorFor(name) })

  const submit = async (e) => {
    e.preventDefault()
    setTouched((t) => ({ ...t, _submit: true }))
    if (Object.keys(clientErrors).length) {
      document.querySelector(`[name="${Object.keys(clientErrors)[0]}"]`)?.focus()
      return
    }
    setStatus('saving')
    setFormError('')
    try {
      const { data } = editing ? await api.put(`/mahasiswa/${id}`, form) : await api.post('/mahasiswa', form)
      toast(editing ? 'Perubahan disimpan' : `${data.data.nama} ditambahkan`)
      navigate(`/mahasiswa/${data.data.id}`, { viewTransition: true })
    } catch (err) {
      setServerErrors(err.response?.data?.errors || {})
      setFormError(errorMessage(err))
      setStatus('idle')
    }
  }

  return (
    <div className="page narrow">
      <Link to={editing ? `/mahasiswa/${id}` : '/'} viewTransition className="back"><Icon name="back" size={18} />{editing ? 'Detail' : 'Mahasiswa'}</Link>
      <h1 className="title-lg">{editing ? 'Ubah data' : 'Mahasiswa baru'}</h1>
      <p className="caption lead">Semua kolom wajib diisi. Kesalahan ditampilkan sebelum data dikirim ke server.</p>

      <div className="preview" aria-hidden="true">
        <Avatar nama={form.nama} nim={form.nim} size={44} />
        <span className="row-main">
          <span className="row-title">{form.nama || 'Nama mahasiswa'}</span>
          <span className="row-sub">{form.nim || 'NIM'} · {form.jurusan || 'Jurusan'}</span>
        </span>
        <span className="row-meta"><Icon name="pin" size={15} />{form.alamat.kota || 'Kota'}</span>
      </div>

      {status === 'loading' ? <p role="status" className="caption">Memuat data…</p> : (
        <form onSubmit={submit} noValidate className="form">
          {formError && <p className="form-error" role="alert"><Icon name="alert" size={18} />{formError}</p>}
          <fieldset>
            <legend className="group-label">Data diri</legend>
            <Field label="NIM" inputMode="numeric" autoComplete="off" {...bind('nim')} />
            <Field label="Nama lengkap" autoComplete="name" {...bind('nama')} />
            <Field label="Jurusan" as="select" {...bind('jurusan')}>
              <option value="" disabled hidden />
              {JURUSAN.map((j) => <option key={j}>{j}</option>)}
            </Field>
            <Field label="Email" type="email" autoComplete="email" {...bind('email')} />
          </fieldset>
          <fieldset>
            <legend className="group-label">Alamat</legend>
            <Field label="Jalan" autoComplete="street-address" {...bind('alamat.jalan')} />
            <Field label="Kota" autoComplete="address-level2" {...bind('alamat.kota')} />
          </fieldset>

          <details className="state-peek">
            <summary>Lihat state form</summary>
            <pre>{JSON.stringify(form, null, 2)}</pre>
          </details>

          <button className="btn btn-primary btn-block" disabled={status === 'saving'}>
            {status === 'saving' ? 'Menyimpan…' : editing ? 'Simpan perubahan' : 'Tambah mahasiswa'}
          </button>
        </form>
      )}
    </div>
  )
}
