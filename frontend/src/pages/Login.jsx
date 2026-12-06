import React, { useState, useContext } from 'react'
import Logo2 from '../assets/Logo2.svg'
import { useNavigate, Link } from 'react-router-dom'
import apiFetch from '../services/api'
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google'
import {
  UserIcon,
  LockClosedIcon,
  EyeIcon,
  EyeSlashIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline'
import { ROUTES } from '../routes/routePaths'
import { UserContext } from '../contexts/UserContext'

const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '635002964281-ot6df7tfd9c9uut42a2s39oaq31u5q5j.apps.googleusercontent.com'

const Login = () => {
  const navigate = useNavigate()
  const [emailOrPhone, setEmailOrPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { setUser, updateTimestamp } = useContext(UserContext)

  const handleAfterLogin = async () => {
    const user = await apiFetch('/account/detail', 'GET')
    setUser(user)
    updateTimestamp()

    if (user.role === 'admin') {
      navigate(ROUTES.ADMIN)
    } else if (!user.profile && user.role === 'employer') {
      navigate(ROUTES.EMPLOYER_PROFILE)
    } else if (!user.profile && user.role === 'student') {
      navigate(ROUTES.STUDENT_PROFILE)
    } else {
      navigate(ROUTES.HOME)
    }
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')

    if (!emailOrPhone.trim()) return setError('Vui lòng nhập email hoặc số điện thoại')
    if (!password.trim()) return setError('Vui lòng nhập mật khẩu')

    setSubmitting(true)
    try {
      await apiFetch('/login', 'POST', {
        authProvider: 'local',
        emailOrPhone: emailOrPhone.trim(),
        password
      })
      await handleAfterLogin()
    } catch (err) {
      setError(err.message || 'Đăng nhập thất bại, vui lòng thử lại.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleGoogleLogin = async (credentialResponse) => {
    setError('')
    setSubmitting(true)
    try {
      await apiFetch('/login', 'POST', {
        authProvider: 'google',
        ggToken: credentialResponse.credential
      })
      await handleAfterLogin()
    } catch (err) {
      setError(err.message || 'Đăng nhập bằng Google thất bại.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <div className="min-h-dvh bg-canvas flex flex-col justify-center px-4 py-10">
        <div className="mx-auto w-full max-w-md">
          <Link
            to={ROUTES.HOME}
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-brand transition-colors"
          >
            <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
            Quay về trang chủ
          </Link>

          <div className="rounded-3xl border border-line bg-surface p-7 sm:p-9 shadow-sm">
            <div className="mb-6">
              <img src={Logo2} alt="Jobiverse" width={132} height={34} className="h-8 w-auto mb-5" />
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
                Đăng nhập tài khoản
              </h1>
              <p className="mt-1.5 text-sm text-ink-muted">
                Chào mừng trở lại. Tiếp tục quản lý hồ sơ, dự án và tuyển dụng.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="emailOrPhone" className="mb-1.5 block text-sm font-semibold text-ink">
                  Email hoặc số điện thoại
                </label>
                <div className="relative">
                  <UserIcon
                    className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-subtle"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    id="emailOrPhone"
                    autoComplete="username"
                    placeholder="name@example.com hoặc 0912345678"
                    className="input-field input-field-focus w-full pl-11"
                    value={emailOrPhone}
                    onChange={(e) => setEmailOrPhone(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="password" className="text-sm font-semibold text-ink">
                    Mật khẩu
                  </label>
                  <Link
                    to={ROUTES.FORGOT_PASSWORD}
                    className="text-xs font-semibold text-brand hover:underline"
                  >
                    Quên mật khẩu?
                  </Link>
                </div>
                <div className="relative">
                  <LockClosedIcon
                    className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-subtle"
                    aria-hidden="true"
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    autoComplete="current-password"
                    placeholder="Nhập mật khẩu của bạn"
                    className="input-field input-field-focus w-full pl-11 pr-11"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-ink-subtle hover:text-ink cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeSlashIcon className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <EyeIcon className="h-5 w-5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="h-12 w-full rounded-xl bg-brand font-semibold text-white hover:bg-brand-dark transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
              </button>
            </form>

            <div className="my-6 flex items-center gap-3">
              <hr className="flex-1 border-line" />
              <span className="text-xs font-medium text-ink-subtle">Hoặc tiếp tục với</span>
              <hr className="flex-1 border-line" />
            </div>

            <div className="flex justify-center">
              <GoogleLogin
                onSuccess={handleGoogleLogin}
                onError={() => setError('Đăng nhập bằng Google thất bại')}
                width="320"
              />
            </div>

            <p className="mt-6 text-center text-sm text-ink-muted">
              Bạn chưa có tài khoản?{' '}
              <Link to={ROUTES.REGISTER} className="font-semibold text-brand hover:underline">
                Đăng ký ngay
              </Link>
            </p>
          </div>
        </div>
      </div>
    </GoogleOAuthProvider>
  )
}

export default Login
