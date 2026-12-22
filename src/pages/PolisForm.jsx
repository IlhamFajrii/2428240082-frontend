import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { api, errorMessage } from '@/lib/api'
import { useToast } from '@/lib/toast'
import { validatePolis, contohNomorPolis } from '@/lib/validate'
import { rupiah, judulJenis } from '@/lib/format'
import { Field } from '@/components/Field'
import { Avatar } from '@/components/Avatar'
import { Icon } from '@/components/Icon'

const EMPTY = { nomorPolis: '', jenis: '', premiBulanan: '', tanggalMulai: '', customer: '' }

export default function PolisForm() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const toast = useToast()
  // Pelanggan yang baru dibuat di /pelanggan/baru langsung terpilih.
  const newCustomer = useLocation().state?.customer
  const [form, setForm] = useState({ ...EMPTY, customer: newCustomer || '' })
  const [pelanggan, setPelanggan] = useState([])
  const [touched, setTouched] = useState({})
  const [serverErrors, setServerErrors] = useState({})
  const [status, setStatus] = useState(editing ? 'loading' : 'idle')
  const [formError, setFormError] = useState('')
  const [contoh, setContoh] = useState('')
  const [jenisList, setJenisList] = useState([])
  const [jenisBaru, setJenisBaru] = useState(null) // null = isian tambah jenis tertutup
  const [jenisError, setJenisError] = useState('')
  const [addingJenis, setAddingJenis] = useState(false)

  useEffect(() => {
    api.get('/pelanggan').then(({ data }) => setPelanggan(data.data)).catch((err) => setFormError(errorMessage(err)))
  }, [])

  useEffect(() => {
    api.get('/jenis').then(({ data }) => setJenisList(data.data.map((j) => j.nama))).catch((err) => setFormError(errorMessage(err)))
  }, [])

  // Contoh nomor polis: lanjutan nomor terbesar tahun ini.
  useEffect(() => {
    if (editing) return
    const awalan = `POL-${new Date().getFullYear()}-`
    api.get('/polis', { params: { q: awalan, sort: '-nomorPolis', limit: 1 } })
      .then(({ data }) => setContoh(contohNomorPolis(data.data[0]?.nomorPolis)))
      .catch(() => setContoh(contohNomorPolis()))
  }, [editing])

  useEffect(() => {
    if (!editing) return
    api.get(`/polis/${id}`)
      .then(({ data }) => {
        const { nomorPolis, jenis, premiBulanan, tanggalMulai, customer } = data.data
        setForm({ nomorPolis, jenis, premiBulanan, tanggalMulai, customer: newCustomer || customer?.id || '' })
        setStatus('idle')
      })
      .catch((err) => { setFormError(errorMessage(err)); setStatus('idle') })
  }, [id, editing, newCustomer])

  const selected = pelanggan.find((p) => p.id === form.customer)

  const clientErrors = validatePolis(form)
  const errors = { ...clientErrors, ...serverErrors }
  const errorFor = (name) => (touched[name] || touched._submit) && errors[name]

  const setField = (name, value) => {
    setServerErrors(({ [name]: _, ...rest }) => rest)
    setForm((f) => ({ ...f, [name]: value }))
  }
  const onChange = (e) => setField(e.target.name, e.target.value)
  // Jangan tampilkan error saat fokus pindah ke tombol submit: baris error baru menggeser tombol dan kliknya meleset.
  const onBlur = (e) => e.relatedTarget?.type !== 'submit' && setTouched((t) => ({ ...t, [e.target.name]: true }))
  const bind = (name) => ({ name, value: form[name], onChange, onBlur, error: errorFor(name) })

  // Ditambah di tempat, tanpa pindah halaman, supaya isian polis tidak hilang.
  const addJenis = async () => {
    if (addingJenis) return
    setAddingJenis(true)
    try {
      const { data } = await api.post('/jenis', { nama: jenisBaru })
      setJenisList((list) => [...list, data.data.nama])
      setField('jenis', data.data.nama)
      setJenisBaru(null)
      toast(`Jenis ${judulJenis(data.data.nama)} ditambahkan`)
      document.querySelector('[name="jenis"]').focus()
    } catch (err) {
      setJenisError(err.response?.data?.errors?.nama || errorMessage(err))
    } finally {
      setAddingJenis(false)
    }
  }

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
      const body = { ...form, premiBulanan: Number(form.premiBulanan) }
      const { data } = editing ? await api.put(`/polis/${id}`, body) : await api.post('/polis', body)
      toast(editing ? 'Perubahan disimpan' : `Polis ${data.data.nomorPolis} ditambahkan`)
      navigate(`/polis/${data.data.id}`, { viewTransition: true })
    } catch (err) {
      setServerErrors(err.response?.data?.errors || {})
      setFormError(errorMessage(err))
      setStatus('idle')
    }
  }

  return (
    <div className="page narrow">
      <Link to={editing ? `/polis/${id}` : '/'} viewTransition className="back"><Icon name="back" size={18} />{editing ? 'Detail' : 'Polis'}</Link>
      <h1 className="title-lg">{editing ? 'Ubah polis' : 'Polis baru'}</h1>
      <p className="caption lead">Semua kolom wajib diisi. Kesalahan ditampilkan sebelum data dikirim ke server.</p>

      <div className="preview" aria-hidden="true">
        <Avatar nama={selected?.nama} kunci={form.nomorPolis} size={44} />
        <span className="row-main">
          <span className="row-title">{selected?.nama || 'Nama pelanggan'}</span>
          <span className="row-sub">{form.nomorPolis || 'Nomor polis'} · {judulJenis(form.jenis) || 'Jenis'}</span>
        </span>
        <span className="row-meta">{/^\d+$/.test(form.premiBulanan) ? `${rupiah(form.premiBulanan)}/bln` : 'Premi'}</span>
      </div>

      {status === 'loading' ? <p role="status" className="caption">Memuat data…</p> : (
        <form onSubmit={submit} noValidate className="form">
          {formError && <p className="form-error" role="alert"><Icon name="alert" size={18} />{formError}</p>}
          <fieldset>
            <legend className="group-label">Data polis</legend>
            <Field label="Nomor polis" autoComplete="off" autoCapitalize="characters" spellCheck={false} {...bind('nomorPolis')}
              hint={contoh ? <>Contoh: {contoh}{form.nomorPolis !== contoh && <button type="button" className="hint-btn" onClick={() => setField('nomorPolis', contoh)}>Pakai nomor ini</button>}</> : 'Format: POL-tahun-nomor, misalnya POL-2026-0001'} />
            <Field label="Jenis asuransi" as="select" {...bind('jenis')}>
              <option value="" disabled hidden />
              {jenisList.map((j) => <option key={j} value={j}>{judulJenis(j)}</option>)}
            </Field>
            {jenisBaru === null ? (
              <button type="button" className="btn btn-link" onMouseDown={(e) => e.preventDefault()} onClick={() => setJenisBaru('')}>
                Jenis belum ada? Tambah jenis <Icon name="chevron" size={16} />
              </button>
            ) : (
              <>
                <Field label="Nama jenis baru" autoFocus autoComplete="off" maxLength={30} value={jenisBaru} error={jenisError}
                  onChange={(e) => { setJenisBaru(e.target.value); setJenisError('') }}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addJenis() } }} />
                <button type="button" className="btn btn-secondary" onClick={addJenis} disabled={addingJenis}>{addingJenis ? 'Menyimpan…' : 'Simpan jenis'}</button>
                <button type="button" className="btn btn-link" onClick={() => { setJenisBaru(null); setJenisError('') }}>Batal</button>
              </>
            )}
            <Field label="Premi bulanan (Rp)" inputMode="numeric" autoComplete="off" hint="Angka saja, tanpa titik. Contoh: 350000" {...bind('premiBulanan')} />
            <Field label="Tanggal mulai" type="date" {...bind('tanggalMulai')} />
          </fieldset>
          <fieldset>
            <legend className="group-label">Pelanggan</legend>
            <Field label="Pelanggan" as="select" {...bind('customer')}>
              <option value="" disabled hidden />
              {pelanggan.map((p) => <option key={p.id} value={p.id}>{p.nama} · {p.email}</option>)}
            </Field>
            <Link to="/pelanggan/baru" state={{ from: editing ? `/polis/${id}/edit` : '/polis/baru' }} viewTransition className="btn btn-link">
              Pelanggan belum ada? Tambah pelanggan <Icon name="chevron" size={16} />
            </Link>
          </fieldset>

          <details className="state-peek">
            <summary>Lihat state form</summary>
            <pre>{JSON.stringify(form, null, 2)}</pre>
          </details>

          <button className="btn btn-primary btn-block" disabled={status === 'saving'}>
            {status === 'saving' ? 'Menyimpan…' : editing ? 'Simpan perubahan' : 'Tambah polis'}
          </button>
        </form>
      )}
    </div>
  )
}
