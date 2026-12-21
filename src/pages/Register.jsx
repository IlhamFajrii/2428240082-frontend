import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, errorMessage } from '@/lib/api'
import { useToast } from '@/lib/toast'
import { validateRegister } from '@/lib/validate'
import { Field } from '@/components/Field'

export default function Register() {
  const navigate = useNavigate()
  const toast = useToast()
  const [form, setForm] = useState({ nama: '', email: '', password: '', konfirmasi: '' })
  const [touched, setTouched] = useState({})
  const [serverErrors, setServerErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  const errors = { ...validateRegister(form), ...serverErrors }
  const show = (name) => (touched[name] || touched._submit) && errors[name]
  const strength = [/.{8,}/, /\d/, /[a-z]/i, /[^a-z\d]/i].filter((r) => r.test(form.password)).length

  const bind = (name) => ({
    name, value: form[name], error: show(name),
    onChange: (e) => { setForm((f) => ({ ...f, [name]: e.target.value })); setServerErrors(({ [name]: _, ...r }) => r) },
    onBlur: (e) => e.relatedTarget?.type !== 'submit' && setTouched((t) => ({ ...t, [name]: true })),
  })

  const submit = async (e) => {
    e.preventDefault()
    setTouched((t) => ({ ...t, _submit: true }))
    const v = validateRegister(form)
    if (Object.keys(v).length) return document.querySelector(`[name="${Object.keys(v)[0]}"]`)?.focus()
    setLoading(true)
    setFormError('')
    try {
      await api.post('/auth/register', { nama: form.nama.trim(), email: form.email.trim(), password: form.password })
      toast('Akun dibuat. Silakan masuk.')
      navigate('/login', { state: { email: form.email.trim() }, viewTransition: true })
    } catch (err) {
      setServerErrors(err.response?.data?.errors || (err.response?.status === 409 ? { email: 'Email ini sudah terdaftar.' } : {}))
      setFormError(errorMessage(err))
      setLoading(false)
    }
  }

  return (
    <div className="page auth">
      <div className="auth-card">
        <h1 className="title-lg">Buat akun</h1>
        <p className="caption lead">Satu akun untuk menambah dan mengubah data polis asuransi.</p>
        <form onSubmit={submit} noValidate className="form">
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <Field label="Nama lengkap" autoComplete="name" {...bind('nama')} />
          <Field label="Email" type="email" autoComplete="email" {...bind('email')} />
          <Field label="Kata sandi" type="password" autoComplete="new-password" {...bind('password')}
            hint="Minimal 6 karakter, kombinasi huruf dan angka." minLength={6} />
          <div className="meter" data-level={form.password ? strength : 0} aria-hidden="true"><span /><span /><span /><span /></div>
          <Field label="Ulangi kata sandi" type="password" autoComplete="new-password" {...bind('konfirmasi')} />
          <button className="btn btn-primary btn-block" disabled={loading}>{loading ? 'Membuat akun…' : 'Buat akun'}</button>
        </form>
        <p className="caption center">Sudah punya akun? <Link to="/login" viewTransition>Masuk</Link></p>
      </div>
    </div>
  )
}
