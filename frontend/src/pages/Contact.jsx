import React, { useState, useContext } from 'react'
import {
  MapPinIcon,
  PhoneIcon,
  EnvelopeIcon,
  ClockIcon,
  CheckCircleIcon,
  PaperAirplaneIcon
} from '@heroicons/react/24/outline'
import { toast } from 'react-toastify'
import BannerText from '../components/BannerText'
import apiFetch from '../services/api'
import { UserContext } from '../contexts/UserContext'

const Contact = () => {
  const { user } = useContext(UserContext)
  const [form, setForm] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    subject: '',
    message: ''
  })
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.fullName.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) {
      toast.error('Vui lòng điền đầy đủ các trường thông tin')
      return
    }
    setSubmitting(true)
    try {
      const res = await apiFetch('/contacts', 'POST', form)
      toast.success(res?.message || 'Gửi liên hệ thành công!')
      setSent(true)
      setForm((prev) => ({ ...prev, subject: '', message: '' }))
    } catch (err) {
      toast.error(err.message || 'Gửi liên hệ thất bại, vui lòng thử lại.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <BannerText
        title="Liên hệ với Jobiverse"
        caption="Đội ngũ hỗ trợ ứng viên và doanh nghiệp luôn sẵn sàng giải đáp thắc mắc và tiếp nhận góp ý của bạn."
      />

      <section className="py-10 sm:py-16">
        <div className="container-responsive">
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            {/* Contact Info */}
            <div className="lg:col-span-5 rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-xs space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-ink">Thông tin liên hệ</h2>
                <p className="mt-1.5 text-sm text-ink-muted">
                  Liên hệ trực tiếp hoặc gửi biểu mẫu bên cạnh. Mọi yêu cầu sẽ được quản trị viên tiếp nhận và phản hồi trong 24 giờ làm việc.
                </p>
              </div>

              <ul className="space-y-4 text-sm">
                <li className="flex items-start gap-3.5 rounded-2xl bg-canvas p-4 border border-line">
                  <MapPinIcon className="h-5 w-5 text-brand shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-ink">Văn phòng</p>
                    <p className="text-ink-muted">170 An Dương Vương, Nguyễn Văn Cừ, Quy Nhơn, Bình Định</p>
                  </div>
                </li>
                <li className="flex items-start gap-3.5 rounded-2xl bg-canvas p-4 border border-line">
                  <PhoneIcon className="h-5 w-5 text-brand shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-ink">Hotline hỗ trợ</p>
                    <a href="tel:+84123456789" className="text-ink-muted hover:text-brand">
                      (+84) 123 456 789
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3.5 rounded-2xl bg-canvas p-4 border border-line">
                  <EnvelopeIcon className="h-5 w-5 text-brand shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-ink">Email</p>
                    <a href="mailto:support@jobiverse.vn" className="text-ink-muted hover:text-brand">
                      support@jobiverse.vn
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3.5 rounded-2xl bg-canvas p-4 border border-line">
                  <ClockIcon className="h-5 w-5 text-brand shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-ink">Giờ làm việc</p>
                    <p className="text-ink-muted">Thứ 2 – Thứ 6: 08:00 – 17:30</p>
                  </div>
                </li>
              </ul>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7 rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-xs">
              <h2 className="font-display text-2xl font-bold text-ink">Gửi yêu cầu trực tuyến</h2>
              <p className="mt-1 text-sm text-ink-muted">
                Điền nội dung bạn cần hỗ trợ (xác minh doanh nghiệp, khiếu nại tin đăng, lỗi kỹ thuật...).
              </p>

              {sent && (
                <div className="mt-5 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm font-medium text-emerald-800">
                  <CheckCircleIcon className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
                  Yêu cầu của bạn đã được lưu vào hệ thống. Quản trị viên sẽ phản hồi qua email sớm nhất.
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="fullName" className="mb-1.5 block text-sm font-semibold text-ink">
                      Họ và tên
                    </label>
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      required
                      value={form.fullName}
                      onChange={handleChange}
                      placeholder="Nguyễn Văn A"
                      className="input-field input-field-focus w-full"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="mb-1.5 block text-sm font-semibold text-ink">
                      Email
                    </label>
                    <input
                      type="email"
                      id="contact-email"
                      name="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="ban@example.com"
                      className="input-field input-field-focus w-full"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="subject" className="mb-1.5 block text-sm font-semibold text-ink">
                    Tiêu đề
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    required
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="VD: Hỗ trợ xác minh tài khoản doanh nghiệp"
                    className="input-field input-field-focus w-full"
                  />
                </div>

                <div>
                  <label htmlFor="message" className="mb-1.5 block text-sm font-semibold text-ink">
                    Nội dung chi tiết
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={5}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Mô tả chi tiết vấn đề hoặc yêu cầu của bạn..."
                    className="w-full rounded-xl border border-line bg-surface p-4 text-sm text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 resize-y"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white hover:bg-brand-dark transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <PaperAirplaneIcon className="h-4 w-4" aria-hidden="true" />
                    {submitting ? 'Đang gửi...' : 'Gửi liên hệ'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default Contact
