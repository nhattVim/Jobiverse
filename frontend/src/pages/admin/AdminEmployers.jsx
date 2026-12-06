import React, { useEffect, useState, useCallback } from 'react'
import { toast } from 'react-toastify'
import {
  CheckBadgeIcon,
  XCircleIcon,
  MagnifyingGlassIcon,
  BuildingOffice2Icon
} from '@heroicons/react/24/outline'
import apiFetch from '../../services/api'
import ConfirmDialog from '../../components/ConfirmDialog'
import { badgeClasses } from '../../utils/formatters'

const VERIFY_META = {
  pending: { label: 'Chờ xác minh', tone: 'amber' },
  verified: { label: 'Đã xác minh', tone: 'emerald' },
  rejected: { label: 'Từ chối', tone: 'rose' }
}

const AdminEmployers = () => {
  const [employers, setEmployers] = useState([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('all')
  const [search, setSearch] = useState('')
  const [actionTarget, setActionTarget] = useState(null) // { emp, nextStatus }
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  const loadEmployers = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ status })
      if (search.trim()) params.set('search', search.trim())
      const data = await apiFetch(`/admin/employers?${params.toString()}`, 'GET')
      setEmployers(Array.isArray(data) ? data : [])
    } catch (err) {
      toast.error('Lỗi tải danh sách doanh nghiệp: ' + err.message)
    } finally {
      setLoading(false)
    }
  }, [status, search])

  useEffect(() => {
    const t = setTimeout(loadEmployers, 250)
    return () => clearTimeout(t)
  }, [loadEmployers])

  const handleConfirmVerify = async () => {
    if (!actionTarget) return
    setBusy(true)
    try {
      await apiFetch(`/admin/employers/${actionTarget.emp._id}/verify`, 'PUT', {
        verificationStatus: actionTarget.nextStatus,
        verificationNote: note.trim()
      })
      toast.success('Đã cập nhật trạng thái xác minh doanh nghiệp')
      setActionTarget(null)
      setNote('')
      loadEmployers()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-xs">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên công ty, đại diện, MST hoặc lĩnh vực..."
            className="h-10 w-full rounded-xl border border-line bg-canvas pl-9 pr-3 text-sm focus:border-brand focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { key: 'all', label: 'Tất cả' },
            { key: 'pending', label: 'Chờ duyệt' },
            { key: 'verified', label: 'Đã xác minh' },
            { key: 'rejected', label: 'Từ chối' }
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
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-32 rounded-2xl bg-surface border border-line animate-pulse" />)}
        </div>
      ) : employers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-16 text-center">
          <BuildingOffice2Icon className="mx-auto h-10 w-10 text-ink-subtle" />
          <p className="mt-3 font-display text-base font-bold text-ink">Không có hồ sơ doanh nghiệp nào</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {employers.map((emp) => {
            const meta = VERIFY_META[emp.verificationStatus || 'pending']
            return (
              <div key={emp._id} className="rounded-2xl border border-line bg-surface p-5 shadow-xs space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-ink truncate">{emp.companyName}</h3>
                    <p className="text-xs text-ink-muted">
                      Đại diện: {emp.representativeName} ({emp.position})
                    </p>
                    <p className="text-xs text-ink-subtle">{emp.account?.email}</p>
                  </div>
                  <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClasses(meta.tone)}`}>
                    {meta.label}
                  </span>
                </div>

                <div className="rounded-xl bg-canvas border border-line p-3 text-xs space-y-1 text-ink-muted">
                  <p><strong className="text-ink">Mã số thuế / Giấy phép:</strong> {emp.prove}</p>
                  <p><strong className="text-ink">Lĩnh vực:</strong> {emp.industry} ({emp.businessScale === 'Companies' ? 'Doanh nghiệp' : 'Cá nhân'})</p>
                  <p><strong className="text-ink">Địa chỉ:</strong> {emp.address}</p>
                  {emp.verificationNote && (
                    <p className="text-rose-700"><strong>Ghi chú duyệt:</strong> {emp.verificationNote}</p>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  {emp.verificationStatus !== 'verified' && (
                    <button
                      type="button"
                      onClick={() => { setActionTarget({ emp, nextStatus: 'verified' }); setNote('') }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      <CheckBadgeIcon className="h-4 w-4" />
                      Xác minh uy tín
                    </button>
                  )}
                  {emp.verificationStatus !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => { setActionTarget({ emp, nextStatus: 'rejected' }); setNote('') }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                    >
                      <XCircleIcon className="h-4 w-4" />
                      Từ chối
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(actionTarget)}
        title={
          actionTarget?.nextStatus === 'verified'
            ? `Xác minh doanh nghiệp "${actionTarget?.emp?.companyName}"?`
            : `Từ chối xác minh "${actionTarget?.emp?.companyName}"?`
        }
        description="Hệ thống sẽ tự động gửi thông báo kết quả xác minh tới tài khoản doanh nghiệp."
        confirmLabel={actionTarget?.nextStatus === 'verified' ? 'Xác nhận duyệt' : 'Từ chối'}
        variant={actionTarget?.nextStatus === 'verified' ? 'success' : 'danger'}
        loading={busy}
        onConfirm={handleConfirmVerify}
        onClose={() => setActionTarget(null)}
      >
        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Ghi chú xác minh / lý do từ chối (tùy chọn)..."
          className="w-full rounded-xl border border-line bg-surface p-3 text-sm focus:border-brand focus:outline-none"
        />
      </ConfirmDialog>
    </div>
  )
}

export default AdminEmployers
