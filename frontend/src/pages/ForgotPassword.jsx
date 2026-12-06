import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Logo2 from '../assets/Logo2.svg'
import apiFetch from '../services/api'
import { ROUTES } from '../routes/routePaths'
import { ArrowLeftIcon, CheckCircleIcon, KeyIcon } from '@heroicons/react/24/outline'

const ForgotPassword = () => {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [devCode, setDevCode] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRequestCode = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    if (!email.trim()) return setError('Vui lòng nhập địa chỉ email')
    setLoading(true)
    try {
      const res = await apiFetch('/forgot-password', 'POST', { email: email.trim() })
      setMessage(res.message)
      if (res.devResetCode) setDevCode(res.devResetCode)
      setStep(2)
    } catch (err) {
      setError(err.message || 'Không thể gửi mã xác nhận')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = async (e) => {
    e.preventDefault()
    setError('')
    if (!code.trim()) return setError('Vui lòng nhập mã xác nhận 6 chữ số')
    if (newPassword.length < 6) return setError('Mật khẩu mới tối thiểu 6 ký tự')
    if (newPassword !== confirmPassword) return setError('Mật khẩu nhập lại không khớp')

    setLoading(true)
    try {
      const res = await apiFetch('/reset-password', 'POST', {
        email: email.trim(),
        code: code.trim(),
        newPassword
      })
      setMessage(res.message)
      setStep(3)
    } catch (err) {
      setError(err.message || 'Đặt lại mật khẩu thất bại')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-dvh bg-canvas flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <Link
          to={ROUTES.LOGIN}
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-brand transition-colors"
        >
          <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
          Quay lại đăng nhập
        </Link>

        <div className="rounded-3xl border border-line bg-surface p-7 sm:p-9 shadow-sm">
          <img src={Logo2} alt="Jobiverse" width={132} height={34} className="h-8 w-auto mb-5" />

          {step === 3 ? (
            <div className="text-center py-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <CheckCircleIcon className="h-8 w-8" aria-hidden="true" />
              </div>
              <h1 className="mt-4 font-display text-2xl font-bold text-ink">
                Đặt lại mật khẩu thành công
              </h1>
              <p className="mt-2 text-sm text-ink-muted">{message}</p>
              <button
                type="button"
                onClick={() => navigate(ROUTES.LOGIN)}
                className="mt-6 h-12 w-full rounded-xl bg-brand font-semibold text-white hover:bg-brand-dark transition-colors cursor-pointer"
              >
                Đăng nhập ngay
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <KeyIcon className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <h1 className="font-display text-xl sm:text-2xl font-bold text-ink">
                    Khôi phục mật khẩu
                  </h1>
                  <p className="text-xs text-ink-muted">
                    {step === 1 ? 'Bước 1/2: Nhập email đăng ký' : 'Bước 2/2: Xác nhận mã & tạo mật khẩu mới'}
                  </p>
                </div>
              </div>

              {error && (
                <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              )}

              {message && (
                <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                  {message}
                  {devCode && (
                    <p className="mt-1 font-bold">
                      Mã kiểm thử môi trường phát triển: <span className="font-mono">{devCode}</span>
                    </p>
                  )}
                </div>
              )}

              {step === 1 ? (
                <form onSubmit={handleRequestCode} className="space-y-4">
                  <div>
                    <label htmlFor="fp-email" className="mb-1.5 block text-sm font-semibold text-ink">
                      Email tài khoản
                    </label>
                    <input
                      id="fp-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ban@example.com"
                      className="input-field input-field-focus w-full"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="h-12 w-full rounded-xl bg-brand font-semibold text-white hover:bg-brand-dark transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {loading ? 'Đang gửi mã...' : 'Gửi mã xác nhận'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleReset} className="space-y-4">
                  <div>
                    <label htmlFor="fp-code" className="mb-1.5 block text-sm font-semibold text-ink">
                      Mã xác nhận (6 chữ số)
                    </label>
                    <input
                      id="fp-code"
                      type="text"
                      required
                      maxLength={6}
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      placeholder="123456"
                      className="input-field input-field-focus w-full tracking-widest font-semibold"
                    />
                  </div>
                  <div>
                    <label htmlFor="fp-new" className="mb-1.5 block text-sm font-semibold text-ink">
                      Mật khẩu mới
                    </label>
                    <input
                      id="fp-new"
                      type="password"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Tối thiểu 6 ký tự"
                      className="input-field input-field-focus w-full"
                    />
                  </div>
                  <div>
                    <label htmlFor="fp-confirm" className="mb-1.5 block text-sm font-semibold text-ink">
                      Xác nhận mật khẩu mới
                    </label>
                    <input
                      id="fp-confirm"
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Nhập lại mật khẩu mới"
                      className="input-field input-field-focus w-full"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="h-12 w-full rounded-xl bg-brand font-semibold text-white hover:bg-brand-dark transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {loading ? 'Đang cập nhật...' : 'Đặt lại mật khẩu'}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default ForgotPassword
