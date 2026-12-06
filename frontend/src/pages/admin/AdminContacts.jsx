import React, { useEffect, useState, useCallback } from 'react'
import { toast } from 'react-toastify'
import { EnvelopeIcon, TrashIcon, ArrowDownTrayIcon, CheckCircleIcon } from '@heroicons/react/24/outline'
import apiFetch from '../../services/api'
import ConfirmDialog from '../../components/ConfirmDialog'
import { badgeClasses, formatRelativeDate } from '../../utils/formatters'

const CONTACT_META = {
  new: { label: 'Mới nhận', tone: 'amber' },
  replied: { label: 'Đã phản hồi', tone: 'blue' },
  resolved: { label: 'Đã đóng', tone: 'emerald' }
}

const AdminContacts = () => {
  const [tab, setTab] = useState('contacts')
  const [contacts, setContacts] = useState([])
  const [subscribers, setSubscribers] = useState([])
  const [loading, setLoading] = useState(true)
  const [replyTarget, setReplyTarget] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [busy, setBusy] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [cData, nData] = await Promise.all([
        apiFetch('/admin/contacts', 'GET').catch(() => []),
        apiFetch('/admin/newsletter', 'GET').catch(() => [])
      ])
      setContacts(Array.isArray(cData) ? cData : [])
      setSubscribers(Array.isArray(nData) ? nData : [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const submitReply = async () => {
    if (!replyTarget) return
    setBusy(true)
    try {
      await apiFetch(`/admin/contacts/${replyTarget._id}`, 'PUT', {
        status: 'resolved',
        adminReply: replyText.trim()
      })
      toast.success('Đã ghi nhận phản hồi và đóng yêu cầu')
      setReplyTarget(null)
      setReplyText('')
      loadData()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  const deleteSubscriber = async (id) => {
    try {
      await apiFetch(`/admin/newsletter/${id}`, 'DELETE')
      setSubscribers((prev) => prev.filter((s) => s._id !== id))
      toast.info('Đã xoá email đăng ký')
    } catch (err) {
      toast.error(err.message)
    }
  }

  const exportCsv = () => {
    const csv = ['Email,NgayDangKy', ...subscribers.map((s) => `${s.email},${new Date(s.createdAt).toISOString()}`)].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'jobiverse-newsletter.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-3.5 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('contacts')}
            className={`rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
              tab === 'contacts' ? 'bg-brand text-white' : 'bg-canvas text-ink-muted hover:text-ink'
            }`}
          >
            Tin nhắn liên hệ ({contacts.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('newsletter')}
            className={`rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
              tab === 'newsletter' ? 'bg-brand text-white' : 'bg-canvas text-ink-muted hover:text-ink'
            }`}
          >
            Đăng ký bản tin ({subscribers.length})
          </button>
        </div>

        {tab === 'newsletter' && subscribers.length > 0 && (
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-3.5 py-2 text-xs font-semibold text-ink hover:bg-surface-muted cursor-pointer"
          >
            <ArrowDownTrayIcon className="h-4 w-4 text-brand" />
            Xuất CSV
          </button>
        )}
      </div>

      {loading ? (
        <div className="h-48 rounded-2xl bg-surface border border-line animate-pulse" />
      ) : tab === 'contacts' ? (
        contacts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-16 text-center">
            <EnvelopeIcon className="mx-auto h-10 w-10 text-ink-subtle" />
            <p className="mt-3 font-display text-base font-bold text-ink">Chưa có tin nhắn liên hệ nào</p>
          </div>
        ) : (
          <div className="space-y-4">
            {contacts.map((c) => {
              const meta = CONTACT_META[c.status] || CONTACT_META.new
              return (
                <article key={c._id} className="rounded-2xl border border-line bg-surface p-5 shadow-xs space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClasses(meta.tone)}`}>
                          {meta.label}
                        </span>
                        <span className="text-xs text-ink-subtle">{formatRelativeDate(c.createdAt)}</span>
                      </div>
                      <h3 className="mt-1.5 font-display text-base font-bold text-ink">{c.subject}</h3>
                      <p className="text-xs text-ink-muted">
                        {c.fullName} • <a href={`mailto:${c.email}`} className="text-brand hover:underline">{c.email}</a>
                      </p>
                    </div>

                    {c.status !== 'resolved' && (
                      <button
                        type="button"
                        onClick={() => { setReplyTarget(c); setReplyText(c.adminReply || '') }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-dark cursor-pointer"
                      >
                        <CheckCircleIcon className="h-4 w-4" />
                        Phản hồi & Đóng
                      </button>
                    )}
                  </div>

                  <p className="rounded-xl border border-line bg-canvas p-3.5 text-sm text-ink-muted whitespace-pre-line">
                    {c.message}
                  </p>

                  {c.adminReply && (
                    <p className="text-xs font-medium text-emerald-700">
                      Ghi chú phản hồi: {c.adminReply}
                    </p>
                  )}
                </article>
              )
            })}
          </div>
        )
      ) : subscribers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-16 text-center text-sm text-ink-muted">
          Chưa có email nào đăng ký bản tin.
        </div>
      ) : (
        <div className="rounded-2xl border border-line bg-surface divide-y divide-line">
          {subscribers.map((s) => (
            <div key={s._id} className="flex items-center justify-between gap-4 px-5 py-3.5">
              <div>
                <p className="text-sm font-semibold text-ink">{s.email}</p>
                <p className="text-xs text-ink-subtle">Đăng ký: {formatRelativeDate(s.createdAt)}</p>
              </div>
              <button
                type="button"
                onClick={() => deleteSubscriber(s._id)}
                aria-label="Xoá email"
                className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(replyTarget)}
        title={`Ghi chú xử lý cho ${replyTarget?.fullName || ''}`}
        description={`Email: ${replyTarget?.email || ''}`}
        confirmLabel="Lưu & Đóng yêu cầu"
        variant="success"
        loading={busy}
        onConfirm={submitReply}
        onClose={() => setReplyTarget(null)}
      >
        <textarea
          rows={4}
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          placeholder="Nhập nội dung đã phản hồi / ghi chú xử lý..."
          className="w-full rounded-xl border border-line bg-surface p-3 text-sm focus:border-brand focus:outline-none"
        />
      </ConfirmDialog>
    </div>
  )
}

export default AdminContacts
