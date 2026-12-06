import React, { useState } from 'react'
import BgNews from '../assets/BgNews.webp'
import apiFetch from '../services/api'
import { toast } from 'react-toastify'
import { PaperAirplaneIcon, CheckCircleIcon } from '@heroicons/react/24/outline'

const News = () => {
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [subscribed, setSubscribed] = useState(false)

  const handleSubscribe = async (e) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubmitting(true)
    try {
      const res = await apiFetch('/newsletter', 'POST', { email: email.trim() })
      toast.success(res?.message || 'Đăng ký nhận bản tin thành công!')
      setSubscribed(true)
      setEmail('')
    } catch (err) {
      toast.error(err.message || 'Không thể đăng ký lúc này, vui lòng thử lại.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section aria-label="Đăng ký nhận bản tin việc làm" className="w-full py-12 sm:py-16 cv-deferred">
      <div className="container-responsive">
        <div className="relative overflow-hidden rounded-3xl bg-ink shadow-xl">
          <img
            src={BgNews}
            alt=""
            width={1200}
            height={400}
            loading="lazy"
            decoding="async"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/80 to-blue-950/75" />

          <div className="relative z-10 grid items-center gap-8 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                Nhận cơ hội dự án & thực tập mới mỗi tuần
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
                Cập nhật việc làm phù hợp ngành học, dự án thực tế từ doanh nghiệp đã xác minh và cẩm nang phỏng vấn sinh viên.
              </p>
            </div>

            <div className="lg:col-span-6">
              {subscribed ? (
                <div className="flex items-center gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/15 px-5 py-4 text-emerald-100">
                  <CheckCircleIcon className="h-6 w-6 shrink-0 text-emerald-400" aria-hidden="true" />
                  <p className="text-sm font-medium">
                    Đã đăng ký thành công. Bản tin việc làm sẽ được gửi tới hộp thư của bạn.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Địa chỉ email của bạn
                  </label>
                  <input
                    type="email"
                    id="newsletter-email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Nhập địa chỉ email của bạn"
                    className="h-12 flex-1 rounded-xl border border-white/15 bg-white/95 px-4 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-accent px-6 text-sm font-bold text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer disabled:opacity-60 shrink-0"
                  >
                    <PaperAirplaneIcon className="h-4 w-4" aria-hidden="true" />
                    {submitting ? 'Đang gửi...' : 'Đăng ký ngay'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default News
