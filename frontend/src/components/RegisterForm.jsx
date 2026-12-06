import React, { useState, useContext, useRef } from 'react'
import Logo2 from '../assets/Logo2.svg'
import { useNavigate, Link } from 'react-router-dom'
import apiFetch from '../services/api'
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google'
import { ROUTES } from '../routes/routePaths'
import { sendEmail } from '../utils/sendEmail'
import { UserContext } from '../contexts/UserContext'
import { ArrowLeftIcon, EyeIcon, EyeSlashIcon, XMarkIcon } from '@heroicons/react/24/outline'

const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '635002964281-ot6df7tfd9c9uut42a2s39oaq31u5q5j.apps.googleusercontent.com'

const RegisterForm = ({ role, onBack }) => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [acceptPolicy, setAcceptPolicy] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const termsDialogRef = useRef(null)
  const { setUser, updateTimestamp } = useContext(UserContext)

  const sendWelcomeEmail = (toEmail) => {
    sendEmail({
      toEmail,
      content: 'Chào mừng bạn đến với Jobiverse! Hãy hoàn thiện hồ sơ và khám phá cơ hội ngay hôm nay.'
    }).catch(() => {})
  }

  const handleAfterRegister = async () => {
    const user = await apiFetch('/account/detail', 'GET')
    setUser(user)
    updateTimestamp()
    sendWelcomeEmail(user.email)

    if (!user.profile && user.role === 'employer') {
      navigate(ROUTES.EMPLOYER_PROFILE)
    } else if (!user.profile && user.role === 'student') {
      navigate(ROUTES.STUDENT_PROFILE)
    } else {
      navigate(ROUTES.HOME)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim()) return setError('Email không được để trống')
    if (!phoneNumber.trim() || !/^\d{9,11}$/.test(phoneNumber.trim())) {
      return setError('Số điện thoại hợp lệ gồm 9–11 chữ số')
    }
    if (password.length < 6) return setError('Mật khẩu phải có ít nhất 6 ký tự')
    if (password !== confirmPassword) return setError('Mật khẩu nhập lại không khớp')
    if (!acceptPolicy) return setError('Bạn cần đồng ý với Điều khoản & Chính sách sử dụng')

    setSubmitting(true)
    try {
      await apiFetch('/register', 'POST', {
        authProvider: 'local',
        email: email.trim(),
        phoneNumber: phoneNumber.trim(),
        password,
        role
      })
      sendWelcomeEmail(email.trim())
      navigate(ROUTES.LOGIN)
    } catch (err) {
      setError(err.message || 'Đăng ký thất bại, vui lòng thử lại.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleGoogleRegister = async (credentialResponse) => {
    setError('')
    setSubmitting(true)
    try {
      await apiFetch('/register', 'POST', {
        authProvider: 'google',
        role,
        ggToken: credentialResponse.credential
      })
      await handleAfterRegister()
    } catch (err) {
      setError(err.message || 'Đăng ký bằng Google thất bại.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <div className="min-h-dvh bg-canvas flex flex-col justify-center px-4 py-10">
        <div className="mx-auto w-full max-w-md">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-brand transition-colors cursor-pointer"
            >
              <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
              Đổi loại tài khoản
            </button>
          )}

          <div className="rounded-3xl border border-line bg-surface p-7 sm:p-9 shadow-sm">
            <img src={Logo2} alt="Jobiverse" width={132} height={34} className="h-8 w-auto mb-4" />
            <div className="mb-6">
              <span className="inline-block rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand mb-2">
                {role === 'employer' ? 'Tài khoản Nhà tuyển dụng' : 'Tài khoản Ứng viên'}
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
                Tạo tài khoản mới
              </h1>
              <p className="mt-1 text-sm text-ink-muted">
                Hoàn tất thông tin bên dưới để bắt đầu sử dụng Jobiverse.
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

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label htmlFor="reg-email" className="mb-1.5 block text-sm font-semibold text-ink">
                  Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="ban@example.com"
                  className="input-field input-field-focus w-full"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="reg-phone" className="mb-1.5 block text-sm font-semibold text-ink">
                  Số điện thoại
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  placeholder="0912345678"
                  className="input-field input-field-focus w-full"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="reg-password" className="mb-1.5 block text-sm font-semibold text-ink">
                  Mật khẩu
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    placeholder="Tối thiểu 6 ký tự"
                    className="input-field input-field-focus w-full pr-11"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-ink-subtle hover:text-ink cursor-pointer"
                  >
                    {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="reg-confirm" className="mb-1.5 block text-sm font-semibold text-ink">
                  Nhập lại mật khẩu
                </label>
                <input
                  id="reg-confirm"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  placeholder="Nhập lại mật khẩu"
                  className="input-field input-field-focus w-full"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>

              <label className="flex items-start gap-2.5 text-sm text-ink-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptPolicy}
                  onChange={(e) => setAcceptPolicy(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-line text-brand focus:ring-brand"
                />
                <span>
                  Tôi đồng ý với{' '}
                  <button
                    type="button"
                    onClick={() => termsDialogRef.current?.showModal()}
                    className="font-semibold text-brand hover:underline cursor-pointer"
                  >
                    Điều khoản sử dụng & Chính sách bảo mật
                  </button>{' '}
                  của Jobiverse.
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="h-12 w-full rounded-xl bg-brand font-semibold text-white hover:bg-brand-dark transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Đang tạo tài khoản...' : 'Đăng ký tài khoản'}
              </button>
            </form>

            <div className="my-6 flex items-center gap-3">
              <hr className="flex-1 border-line" />
              <span className="text-xs font-medium text-ink-subtle">Hoặc đăng ký nhanh bằng</span>
              <hr className="flex-1 border-line" />
            </div>

            <div className="flex justify-center">
              <GoogleLogin
                onSuccess={handleGoogleRegister}
                onError={() => setError('Đăng ký bằng Google thất bại')}
                width="320"
              />
            </div>

            <p className="mt-6 text-center text-sm text-ink-muted">
              Bạn đã có tài khoản?{' '}
              <Link to={ROUTES.LOGIN} className="font-semibold text-brand hover:underline">
                Đăng nhập
              </Link>
            </p>
          </div>
        </div>

        {/* Native Terms Dialog */}
        <dialog
          ref={termsDialogRef}
          {...({ closedby: 'any' })}
          aria-labelledby="terms-title"
          className="modern-dialog m-auto w-[min(92vw,540px)] rounded-2xl border border-line bg-surface p-0 text-ink shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-line px-6 py-4">
            <h1 id="terms-title" className="font-display text-lg font-bold">
              Điều khoản sử dụng & Chính sách bảo mật
            </h1>
            <button
              type="button"
              onClick={() => termsDialogRef.current?.close()}
              aria-label="Đóng"
              className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted cursor-pointer"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
          <div className="max-h-[60dvh] overflow-y-auto px-6 py-4 space-y-3 text-sm leading-relaxed text-ink-muted">
            <p>1. Người dùng cam kết cung cấp thông tin hồ sơ, học vấn và doanh nghiệp trung thực.</p>
            <p>2. Nhà tuyển dụng không được thu phí ứng tuyển trái phép hoặc đăng tin sai sự thật. Các tin vi phạm sẽ bị quản trị viên gỡ bỏ.</p>
            <p>3. Jobiverse bảo mật mật khẩu bằng hàm băm bcrypt và chỉ chia sẻ CV của ứng viên khi ứng viên chủ động nộp đơn hoặc chấp nhận lời mời.</p>
            <p>4. Bạn có thể cập nhật mật khẩu, chỉnh sửa hồ sơ hoặc yêu cầu hỗ trợ bất cứ lúc nào tại mục Liên hệ.</p>
          </div>
          <div className="flex justify-end border-t border-line px-6 py-3.5">
            <button
              type="button"
              onClick={() => {
                setAcceptPolicy(true)
                termsDialogRef.current?.close()
              }}
              className="rounded-xl bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-brand-dark cursor-pointer"
            >
              Đã hiểu & Đồng ý
            </button>
          </div>
        </dialog>
      </div>
    </GoogleOAuthProvider>
  )
}

export default RegisterForm
