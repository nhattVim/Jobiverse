import React, { useState } from 'react'
import { toast } from 'react-toastify'
import { MegaphoneIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline'
import apiFetch from '../../services/api'

const AdminNotifications = () => {
  const [targetRole, setTargetRole] = useState('all')
  const [content, setContent] = useState('')
  const [link, setLink] = useState('')
  const [sending, setSending] = useState(false)
  const [lastResult, setLastResult] = useState(null)

  const handleBroadcast = async (e) => {
    e.preventDefault()
    if (!content.trim()) return toast.error('Vui lòng nhập nội dung thông báo')
    setSending(true)
    try {
      const res = await apiFetch('/admin/notifications/broadcast', 'POST', {
        targetRole,
        content: content.trim(),
        link: link.trim()
      })
      toast.success(res?.message || 'Đã gửi thông báo thành công!')
      setLastResult(res)
      setContent('')
      setLink('')
    } catch (err) {
      toast.error(err.message || 'Gửi thông báo thất bại')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <section className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <MegaphoneIcon className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-ink">Gửi thông báo toàn hệ thống</h2>
            <p className="text-xs text-ink-muted">
              Thông báo sẽ hiển thị trực tiếp tại mục Chuông thông báo của nhóm người dùng được chọn.
            </p>
          </div>
        </div>

        <form onSubmit={handleBroadcast} className="space-y-4">
          <div>
            <label htmlFor="bc-role" className="mb-1.5 block text-sm font-semibold text-ink">
              Đối tượng nhận thông báo
            </label>
            <select
              id="bc-role"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="input-field input-field-focus w-full"
            >
              <option value="all">Toàn bộ người dùng đang hoạt động</option>
              <option value="student">Chỉ Ứng viên / Sinh viên</option>
              <option value="employer">Chỉ Nhà tuyển dụng / Doanh nghiệp</option>
            </select>
          </div>

          <div>
            <label htmlFor="bc-content" className="mb-1.5 block text-sm font-semibold text-ink">
              Nội dung thông báo *
            </label>
            <textarea
              id="bc-content"
              rows={4}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="VD: Jobiverse sẽ bảo trì nâng cấp hệ thống vào 23:00 hôm nay..."
              className="w-full rounded-xl border border-line bg-surface p-4 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
            />
          </div>

          <div>
            <label htmlFor="bc-link" className="mb-1.5 block text-sm font-semibold text-ink">
              Đường dẫn đính kèm (tùy chọn)
            </label>
            <input
              id="bc-link"
              type="text"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="VD: /job-list hoặc /about"
              className="input-field input-field-focus w-full"
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white hover:bg-brand-dark transition-colors cursor-pointer disabled:opacity-60"
          >
            <PaperAirplaneIcon className="h-4 w-4" aria-hidden="true" />
            {sending ? 'Đang gửi...' : 'Phát thông báo ngay'}
          </button>
        </form>

        {lastResult && (
          <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            {lastResult.message}
          </div>
        )}
      </section>
    </div>
  )
}

export default AdminNotifications
