import React, { useState, useEffect, useContext, useRef, useCallback } from 'react'
import { toast } from 'react-toastify'
import Sidebar from '../components/Sidebar'
import BannerText from '../components/BannerText'
import { UserContext } from '../contexts/UserContext'
import apiFetch from '../services/api'
import Note from '../components/Note'

const Security = () => {
  const { user, setUser } = useContext(UserContext)

  const [loading, setLoading] = useState(true)
  const [hasPassword, setHasPassword] = useState(false)
  const [passLoading, setPassLoading] = useState(false)
  const [phoneLoading, setPhoneLoading] = useState(false)

  const phoneRef = useRef(user?.phoneNumber || '')
  const [phone, setPhone] = useState(phoneRef.current)
  const [form, setForm] = useState({
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: ''
  })

  useEffect(() => {
    let ignore = false
    apiFetch('/account/has-password')
      .then((res) => {
        if (!ignore) setHasPassword(Boolean(res?.hasPassword))
      })
      .catch((err) => {
        if (!ignore) toast.error(`Lỗi tải dữ liệu bảo mật: ${err.message || ''}`)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => { ignore = true }
  }, [])

  const handleChange = useCallback(({ target: { name, value } }) => {
    setForm((prev) => ({ ...prev, [name]: value }))
  }, [])

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    if (form.newPassword.length < 6) {
      return toast.error('Mật khẩu mới phải có ít nhất 6 ký tự')
    }
    if (form.newPassword !== form.confirmNewPassword) {
      return toast.error('Mật khẩu mới nhập lại không khớp')
    }
    if (hasPassword && !form.currentPassword) {
      return toast.error('Vui lòng nhập mật khẩu hiện tại')
    }

    setPassLoading(true)
    try {
      await apiFetch('/account/update-password', 'PUT', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword
      })
      toast.success(hasPassword ? 'Đổi mật khẩu thành công!' : 'Thiết lập mật khẩu thành công!')
      setHasPassword(true)
      setForm((f) => ({ ...f, currentPassword: '', newPassword: '', confirmNewPassword: '' }))
    } catch (err) {
      toast.error(err.message || 'Thao tác thất bại')
    } finally {
      setPassLoading(false)
    }
  }

  const handlePhoneSubmit = async (e) => {
    e.preventDefault()
    if (!/^\d{9,11}$/.test(phone.trim())) {
      toast.error('Số điện thoại hợp lệ gồm 9–11 chữ số')
      return
    }
    setPhoneLoading(true)
    try {
      await apiFetch('/account/update-phone', 'PUT', { phone: phone.trim() })
      toast.success('Cập nhật số điện thoại thành công!')
      setUser((u) => ({ ...u, phoneNumber: phone.trim() }))
      phoneRef.current = phone.trim()
    } catch (err) {
      toast.error(err.message || 'Cập nhật số điện thoại thất bại')
    } finally {
      setPhoneLoading(false)
    }
  }

  return (
    <div className="min-h-screen pb-16">
      <BannerText
        title="Cài đặt bảo mật"
        caption="Cập nhật mật khẩu và số điện thoại liên kết để bảo vệ tài khoản Jobiverse của bạn."
      />

      <div className="container-responsive py-8 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <aside className="lg:col-span-3">
            <Sidebar />
          </aside>

          <div className="lg:col-span-9 space-y-6">
            {loading ? (
              <div className="h-64 rounded-3xl border border-line bg-surface animate-pulse" />
            ) : (
              <>
                <section className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-xs">
                  <h2 className="font-display text-xl font-bold text-ink mb-5">
                    {hasPassword ? 'Thay đổi mật khẩu' : 'Thiết lập mật khẩu'}
                  </h2>

                  <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-xl">
                    <div>
                      <label htmlFor="sec-email" className="mb-1.5 block text-sm font-semibold text-ink">
                        Email đăng nhập
                      </label>
                      <input
                        id="sec-email"
                        type="email"
                        value={form.email}
                        readOnly
                        className="input-field w-full bg-surface-muted text-ink-muted cursor-not-allowed"
                      />
                    </div>

                    {hasPassword && (
                      <div>
                        <label htmlFor="currentPassword" className="mb-1.5 block text-sm font-semibold text-ink">
                          Mật khẩu hiện tại
                        </label>
                        <input
                          id="currentPassword"
                          name="currentPassword"
                          type="password"
                          required
                          value={form.currentPassword}
                          onChange={handleChange}
                          placeholder="Nhập mật khẩu hiện tại"
                          className="input-field input-field-focus w-full"
                        />
                      </div>
                    )}

                    <div>
                      <label htmlFor="newPassword" className="mb-1.5 block text-sm font-semibold text-ink">
                        Mật khẩu mới
                      </label>
                      <input
                        id="newPassword"
                        name="newPassword"
                        type="password"
                        required
                        minLength={6}
                        value={form.newPassword}
                        onChange={handleChange}
                        placeholder="Tối thiểu 6 ký tự"
                        className="input-field input-field-focus w-full"
                      />
                    </div>

                    <div>
                      <label htmlFor="confirmNewPassword" className="mb-1.5 block text-sm font-semibold text-ink">
                        Nhập lại mật khẩu mới
                      </label>
                      <input
                        id="confirmNewPassword"
                        name="confirmNewPassword"
                        type="password"
                        required
                        value={form.confirmNewPassword}
                        onChange={handleChange}
                        placeholder="Nhập lại mật khẩu mới"
                        className="input-field input-field-focus w-full"
                      />
                    </div>

                    {!hasPassword && (
                      <Note content="Tài khoản đăng nhập bằng Google chưa có mật khẩu. Bạn có thể thiết lập mật khẩu để đăng nhập trực tiếp bằng email." />
                    )}

                    <button
                      type="submit"
                      disabled={passLoading}
                      className="rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {passLoading ? 'Đang lưu...' : 'Lưu mật khẩu'}
                    </button>
                  </form>
                </section>

                <section className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-xs">
                  <h2 className="font-display text-xl font-bold text-ink mb-5">
                    {phoneRef.current ? 'Cập nhật số điện thoại' : 'Thêm số điện thoại'}
                  </h2>

                  <form onSubmit={handlePhoneSubmit} className="space-y-4 max-w-xl">
                    <div>
                      <label htmlFor="sec-phone" className="mb-1.5 block text-sm font-semibold text-ink">
                        Số điện thoại
                      </label>
                      <input
                        id="sec-phone"
                        name="phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0912345678"
                        className="input-field input-field-focus w-full"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={phoneLoading}
                      className="rounded-xl bg-ink px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {phoneLoading ? 'Đang cập nhật...' : 'Cập nhật số điện thoại'}
                    </button>
                  </form>
                </section>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Security
