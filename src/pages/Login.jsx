import { useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { errorMessage } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useToast } from '@/lib/toast'
import { validateLogin } from '@/lib/validate'
import { Field } from '@/components/Field'

export default function Login() {
  const { user, login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const card = useRef(null)
  const [form, setForm] = useState({ email: location.state?.email || '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user && !loading) return <Navigate to="/" replace />

  // Getar menggeleng seperti layar masuk macOS saat kata sandi salah.
  const shake = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.fromTo(card.current, { x: 0 }, { keyframes: { x: [0, -16, 13, -9, 6, -3, 0] }, duration: 0.55, ease: 'power2.out' })
  }

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
    setErrors((er) => ({ ...er, [e.target.name]: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const v = validateLogin(form)
    setErrors(v)
    setFormError('')
    if (Object.keys(v).length) return shake()
    setLoading(true)
    try {
      const u = await login(form.email.trim(), form.password)
      toast(`Selamat datang, ${u.nama}`)
      navigate(location.state?.from || '/', { replace: true, viewTransition: true })
    } catch (err) {
      setLoading(false)
      setFormError(errorMessage(err))
      setForm((f) => ({ ...f, password: '' }))
      shake()
    }
  }

  return (
    <div className="page auth">
      <div ref={card} className="auth-card">
        <h1 className="title-lg">Masuk</h1>
        <p className="caption lead">{location.state?.from ? 'Halaman itu perlu login. Masuk dulu untuk melanjutkan.' : 'Gunakan akun yang terdaftar di API Tugas 3.'}</p>
        <form onSubmit={submit} noValidate className="form">
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <Field label="Email" type="email" name="email" autoComplete="email" value={form.email} onChange={onChange} error={errors.email} />
          <Field label="Kata sandi" type="password" name="password" autoComplete="current-password" value={form.password} onChange={onChange} error={errors.password} />
          <button className="btn btn-primary btn-block" disabled={loading}>{loading ? 'Memeriksa…' : 'Masuk'}</button>
        </form>
        <p className="caption center">Belum punya akun? <Link to="/register" viewTransition>Daftar sekarang</Link></p>
      </div>
    </div>
  )
}
