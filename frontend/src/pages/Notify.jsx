import React, { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { BellIcon, TrashIcon, CheckIcon, ArrowUpRightIcon } from '@heroicons/react/24/outline'
import BannerText from '../components/BannerText'
import Sidebar from '../components/Sidebar'
import ConfirmDialog from '../components/ConfirmDialog'
import apiFetch from '../services/api'
import { formatRelativeDate } from '../utils/formatters'

const TYPE_STYLES = {
  application: { label: 'Ứng tuyển', cls: 'bg-blue-50 text-blue-700' },
  invitation: { label: 'Lời mời', cls: 'bg-violet-50 text-violet-700' },
  moderation: { label: 'Kiểm duyệt', cls: 'bg-amber-50 text-amber-800' },
  system: { label: 'Hệ thống', cls: 'bg-emerald-50 text-emerald-700' },
  info: { label: 'Thông báo', cls: 'bg-slate-100 text-slate-700' }
}

const Notify = () => {
  const [loading, setLoading] = useState(true)
  const [notiList, setNotiList] = useState([])
  const [filter, setFilter] = useState('all')
  const [confirmClearOpen, setConfirmClearOpen] = useState(false)

  useEffect(() => {
    let ignore = false
    const load = async () => {
      try {
        const data = await apiFetch('/notify', 'GET')
        if (!ignore) setNotiList(Array.isArray(data) ? data : [])
        await apiFetch('/notify/mark-as-read', 'PUT').catch(() => {})
      } catch (err) {
        if (!ignore) toast.error('Không thể tải thông báo: ' + err.message)
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    load()
    return () => { ignore = true }
  }, [])

  const visibleList = useMemo(() => {
    if (filter === 'unread') return notiList.filter((n) => !n.isRead)
    return notiList
  }, [notiList, filter])

  const handleDeleteOne = async (id) => {
    try {
      await apiFetch(`/notify/${id}`, 'DELETE')
      setNotiList((prev) => prev.filter((item) => item._id !== id))
    } catch (err) {
      toast.error('Không thể xoá thông báo: ' + err.message)
    }
  }

  const handleClearAll = async () => {
    try {
      await apiFetch('/notify', 'DELETE')
      setNotiList([])
      setConfirmClearOpen(false)
      toast.success('Đã xoá toàn bộ thông báo')
    } catch (err) {
      toast.error('Không thể xoá tất cả: ' + err.message)
    }
  }

  const handleMarkAllRead = async () => {
    try {
      await apiFetch('/notify/mark-as-read', 'PUT')
      setNotiList((prev) => prev.map((n) => ({ ...n, isRead: true })))
      toast.success('Đã đánh dấu đã đọc tất cả')
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="min-h-screen pb-16">
      <BannerText
        title="Thông báo"
        caption="Cập nhật mới nhất về đơn ứng tuyển, lịch phỏng vấn, lời mời và thông báo từ hệ thống."
      />

      <div className="container-responsive py-8 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <aside className="lg:col-span-3">
            <Sidebar />
          </aside>

          <section className="lg:col-span-9 rounded-3xl border border-line bg-surface p-5 sm:p-7 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-4 mb-5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                    filter === 'all' ? 'bg-brand text-white' : 'bg-canvas text-ink-muted'
                  }`}
                >
                  Tất cả ({notiList.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('unread')}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                    filter === 'unread' ? 'bg-brand text-white' : 'bg-canvas text-ink-muted'
                  }`}
                >
                  Chưa đọc ({notiList.filter((n) => !n.isRead).length})
                </button>
              </div>

              {notiList.length > 0 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1 rounded-xl border border-line bg-canvas px-3 py-2 text-xs font-semibold text-ink hover:bg-surface-muted cursor-pointer"
                  >
                    <CheckIcon className="h-4 w-4 text-brand" />
                    Đã đọc tất cả
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearOpen(true)}
                    className="inline-flex items-center gap-1 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                  >
                    <TrashIcon className="h-4 w-4" />
                    Xoá tất cả
                  </button>
                </div>
              )}
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-18 rounded-2xl bg-canvas animate-pulse" />
                ))}
              </div>
            ) : visibleList.length === 0 ? (
              <div className="py-14 text-center">
                <BellIcon className="mx-auto h-10 w-10 text-ink-subtle" aria-hidden="true" />
                <p className="mt-3 font-display text-base font-bold text-ink">Không có thông báo nào</p>
                <p className="mt-1 text-sm text-ink-muted">Bạn đã cập nhật toàn bộ hoạt động mới nhất.</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {visibleList.map((noti) => {
                  const style = TYPE_STYLES[noti.type] || TYPE_STYLES.info
                  return (
                    <li
                      key={noti._id}
                      className={`flex items-start justify-between gap-4 rounded-2xl border p-4 transition-colors ${
                        noti.isRead ? 'border-line bg-canvas/60' : 'border-brand/30 bg-brand-soft/40'
                      }`}
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${style.cls}`}>
                            {style.label}
                          </span>
                          <span className="text-xs text-ink-subtle">
                            {formatRelativeDate(noti.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm text-ink leading-relaxed">{noti.content}</p>
                        {noti.link && (
                          <Link
                            to={noti.link}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                          >
                            Xem chi tiết
                            <ArrowUpRightIcon className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteOne(noti._id)}
                        aria-label="Xoá thông báo"
                        className="rounded-lg p-1.5 text-ink-subtle hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer shrink-0"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={confirmClearOpen}
        title="Xoá toàn bộ thông báo?"
        description="Tất cả thông báo hiện có trong hộp thư của bạn sẽ bị xoá vĩnh viễn."
        confirmLabel="Xoá tất cả"
        variant="danger"
        onConfirm={handleClearAll}
        onClose={() => setConfirmClearOpen(false)}
      />
    </div>
  )
}

export default Notify
