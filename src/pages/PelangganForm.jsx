import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api, errorMessage } from '@/lib/api'
import { useToast } from '@/lib/toast'
import { validatePelanggan } from '@/lib/validate'
import { Field } from '@/components/Field'
import { Icon } from '@/components/Icon'

const EMPTY = { nama: '', email: '', nomorTelepon: '', alamat: '' }

export default function PelangganForm() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const back = state?.from || '/polis/baru'
  const toast = useToast()
  const [form, setForm] = useState(EMPTY)
  const [touched, setTouched] = useState({})
  const [serverErrors, setServerErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const clientErrors = validatePelanggan(form)
  const errors = { ...clientErrors, ...serverErrors }
  const onChange = (e) => {
    const { name, value } = e.target
    setServerErrors(({ [name]: _, ...rest }) => rest)
    setForm((f) => ({ ...f, [name]: value }))
  }
  // Sama seperti form polis: error tidak muncul saat fokus pindah ke tombol submit supaya tombol tidak bergeser.
  const onBlur = (e) => e.relatedTarget?.type !== 'submit' && setTouched((t) => ({ ...t, [e.target.name]: true }))
  const bind = (name) => ({ name, value: form[name], onChange, onBlur, error: (touched[name] || touched._submit) && errors[name] })

  const submit = async (e) => {
    e.preventDefault()
    setTouched((t) => ({ ...t, _submit: true }))
    if (Object.keys(clientErrors).length) {
      document.querySelector(`[name="${Object.keys(clientErrors)[0]}"]`)?.focus()
      return
    }
    setSaving(true)
    setFormError('')
    try {
      const { data } = await api.post('/pelanggan', form)
      toast(`Pelanggan ${data.data.nama} ditambahkan`)
      // Kembali ke form polis dengan pelanggan baru langsung terpilih.
      navigate(back, { state: { customer: data.data.id }, viewTransition: true })
    } catch (err) {
      setServerErrors(err.response?.data?.errors || {})
      setFormError(errorMessage(err))
      setSaving(false)
    }
  }

  return (
    <div className="page narrow">
      <Link to={back} viewTransition className="back"><Icon name="back" size={18} />Polis</Link>
      <h1 className="title-lg">Pelanggan baru</h1>
      <p className="caption lead">Data pelanggan disimpan terpisah dan bisa dipakai untuk beberapa polis.</p>

      <form onSubmit={submit} noValidate className="form">
        {formError && <p className="form-error" role="alert"><Icon name="alert" size={18} />{formError}</p>}
        <fieldset>
          <legend className="group-label">Data pelanggan</legend>
          <Field label="Nama lengkap" autoComplete="name" {...bind('nama')} />
          <Field label="Email" type="email" autoComplete="email" autoCorrect="off" autoCapitalize="none" spellCheck={false} {...bind('email')} />
          <Field label="Nomor telepon" type="tel" autoComplete="tel" hint="Contoh: 081234567890 atau +6281234567890" {...bind('nomorTelepon')} />
          <Field label="Alamat" as="textarea" rows={3} autoComplete="street-address" {...bind('alamat')} />
        </fieldset>
        <button className="btn btn-primary btn-block" disabled={saving}>{saving ? 'Menyimpan…' : 'Simpan pelanggan'}</button>
      </form>
    </div>
  )
}
