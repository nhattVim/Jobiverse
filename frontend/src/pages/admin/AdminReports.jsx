import React, { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { FlagIcon, CheckIcon, XMarkIcon, EyeIcon } from '@heroicons/react/24/outline'
import apiFetch from '../../services/api'
import ConfirmDialog from '../../components/ConfirmDialog'
import { REPORT_REASON_LABELS, badgeClasses, formatRelativeDate } from '../../utils/formatters'

const STATUS_META = {
  pending: { label: 'Chờ xử lý', tone: 'amber' },
  resolved: { label: 'Đã giải quyết', tone: 'emerald' },
  dismissed: { label: 'Đã bác bỏ', tone: 'slate' }
}

const AdminReports = () => {
  const [reports, setReports] = useState([])
  const [status, setStatus] = useState('all')
  const [loading, setLoading] = useState(true)
  const [resolveTarget, setResolveTarget] = useState(null) // { report, nextStatus }
  const [note, setNote] = useState('')
  const [closeProject, setCloseProject] = useState(false)
  const [busy, setBusy] = useState(false)

  const loadReports = useCallback(async () => {
    setLoading(true)
    try {
      const data = await apiFetch(`/admin/reports?status=${status}`, 'GET')
      setReports(Array.isArray(data) ? data : [])
    } catch (err) {
      toast.error('Lỗi tải báo cáo: ' + err.message)
    } finally {
      setLoading(false)
    }
  }, [status])

  useEffect(() => {
    loadReports()
  }, [loadReports])

  const submitResolution = async () => {
    if (!resolveTarget) return
    setBusy(true)
    try {
      await apiFetch(`/admin/reports/${resolveTarget.report._id}`, 'PUT', {
        status: resolveTarget.nextStatus,
        resolutionNote: note.trim(),
        closeProject: resolveTarget.nextStatus === 'resolved' && closeProject
      })
      toast.success('Đã xử lý báo cáo vi phạm')
      setResolveTarget(null)
      setNote('')
      setCloseProject(false)
      loadReports()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface p-3.5 shadow-xs">
        {[
          { key: 'all', label: 'Tất cả' },
          { key: 'pending', label: 'Chờ xử lý' },
          { key: 'resolved', label: 'Đã giải quyết' },
          { key: 'dismissed', label: 'Đã bác bỏ' }
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatus(tab.key)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              status === tab.key ? 'bg-brand text-white' : 'bg-canvas text-ink-muted hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => <div key={i} className="h-32 rounded-2xl bg-surface border border-line animate-pulse" />)}
        </div>
      ) : reports.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-16 text-center">
          <FlagIcon className="mx-auto h-10 w-10 text-ink-subtle" />
          <p className="mt-3 font-display text-base font-bold text-ink">Không có báo cáo vi phạm nào</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((rep) => {
            const meta = STATUS_META[rep.status] || STATUS_META.pending
            return (
              <article key={rep._id} className="rounded-2xl border border-line bg-surface p-5 shadow-xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClasses(meta.tone)}`}>
                        {meta.label}
                      </span>
                      <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                        {REPORT_REASON_LABELS[rep.reason] || rep.reason}
                      </span>
                      <span className="text-xs text-ink-subtle">{formatRelativeDate(rep.createdAt)}</span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold text-ink">
                      Tin bị báo cáo: {rep.project?.title || 'Tin đã bị xoá'}
                    </h3>
                    <p className="text-xs text-ink-muted">
                      Người báo cáo: {rep.reporter?.email || 'Ẩn danh'}
                    </p>
                  </div>

                  {rep.project?._id && (
                    <Link
                      to={`/job-detail/${rep.project._id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-3.5 py-2 text-xs font-semibold text-ink hover:bg-surface-muted shrink-0"
                    >
                      <EyeIcon className="h-4 w-4 text-brand" />
                      Kiểm tra tin
                    </Link>
                  )}
                </div>

                {rep.details && (
                  <p className="rounded-xl border border-line bg-canvas p-3 text-sm text-ink-muted">
                    {rep.details}
                  </p>
                )}

                {rep.resolutionNote && (
                  <p className="text-xs text-emerald-700 font-medium">
                    Kết quả xử lý: {rep.resolutionNote}
                  </p>
                )}

                {rep.status === 'pending' && (
                  <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setResolveTarget({ report: rep, nextStatus: 'resolved' })
                        setCloseProject(true)
                        setNote('')
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      <CheckIcon className="h-4 w-4" />
                      Xác nhận & Xử lý
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setResolveTarget({ report: rep, nextStatus: 'dismissed' })
                        setCloseProject(false)
                        setNote('')
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-muted cursor-pointer"
                    >
                      <XMarkIcon className="h-4 w-4" />
                      Bác bỏ báo cáo
                    </button>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(resolveTarget)}
        title={resolveTarget?.nextStatus === 'resolved' ? 'Xác nhận xử lý báo cáo' : 'Bác bỏ báo cáo này?'}
        confirmLabel="Hoàn tất"
        variant={resolveTarget?.nextStatus === 'resolved' ? 'danger' : 'primary'}
        loading={busy}
        onConfirm={submitResolution}
        onClose={() => setResolveTarget(null)}
      >
        <div className="space-y-3">
          {resolveTarget?.nextStatus === 'resolved' && (
            <label className="flex items-center gap-2.5 text-sm font-medium text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={closeProject}
                onChange={(e) => setCloseProject(e.target.checked)}
                className="h-4 w-4 accent-rose-600"
              />
              Đóng và ẩn tin tuyển dụng bị báo cáo ngay lập tức
            </label>
          )}
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ghi chú xử lý..."
            className="w-full rounded-xl border border-line bg-surface p-3 text-sm focus:border-brand focus:outline-none"
          />
        </div>
      </ConfirmDialog>
    </div>
  )
}

export default AdminReports
