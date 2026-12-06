import React, { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  MagnifyingGlassIcon,
  CheckIcon,
  XMarkIcon,
  StarIcon,
  TrashIcon,
  EyeIcon
} from '@heroicons/react/24/outline'
import { StarIcon as StarSolidIcon } from '@heroicons/react/24/solid'
import apiFetch from '../../services/api'
import ConfirmDialog from '../../components/ConfirmDialog'
import Pagination from '../../components/Pagination'
import {
  APPROVAL_STATUS_META,
  PROJECT_STATUS_META,
  badgeClasses,
  formatSalary
} from '../../utils/formatters'

const AdminProjects = () => {
  const [projects, setProjects] = useState([])
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [approvalStatus, setApprovalStatus] = useState('all')
  const [page, setPage] = useState(1)

  const [rejectTarget, setRejectTarget] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [busy, setBusy] = useState(false)

  const loadProjects = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '12',
        status,
        approvalStatus
      })
      if (search.trim()) params.set('search', search.trim())
      const res = await apiFetch(`/admin/projects?${params.toString()}`, 'GET')
      setProjects(res?.data || [])
      setPagination(res?.pagination || { page: 1, totalPages: 1, total: 0 })
    } catch (err) {
      toast.error('Lỗi tải danh sách tin: ' + err.message)
    } finally {
      setLoading(false)
    }
  }, [page, status, approvalStatus, search])

  useEffect(() => {
    const t = setTimeout(loadProjects, 250)
    return () => clearTimeout(t)
  }, [loadProjects])

  const moderate = async (projectId, body, successMsg) => {
    try {
      await apiFetch(`/admin/projects/${projectId}/moderate`, 'PUT', body)
      toast.success(successMsg)
      loadProjects()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleConfirmReject = async () => {
    if (!rejectTarget) return
    setBusy(true)
    try {
      await apiFetch(`/admin/projects/${rejectTarget._id}/moderate`, 'PUT', {
        approvalStatus: 'rejected',
        status: 'closed',
        rejectionReason: rejectReason.trim()
      })
      toast.success('Đã từ chối và đóng tin tuyển dụng')
      setRejectTarget(null)
      setRejectReason('')
      loadProjects()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setBusy(true)
    try {
      await apiFetch(`/admin/projects/${deleteTarget._id}`, 'DELETE')
      toast.success('Đã gỡ bỏ tin tuyển dụng')
      setDeleteTarget(null)
      loadProjects()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center gap-3 rounded-2xl border border-line bg-surface p-4 shadow-xs">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            type="search"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            placeholder="Tìm theo tiêu đề tin hoặc tỉnh/thành..."
            className="h-10 w-full rounded-xl border border-line bg-canvas pl-9 pr-3 text-sm focus:border-brand focus:outline-none"
          />
        </div>
        <select
          aria-label="Lọc trạng thái tuyển"
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1) }}
          className="h-10 rounded-xl border border-line bg-canvas px-3 text-sm font-medium cursor-pointer"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="open">Đang tuyển</option>
          <option value="in-progress">Đang thực hiện</option>
          <option value="closed">Đã đóng</option>
        </select>
        <select
          aria-label="Lọc kiểm duyệt"
          value={approvalStatus}
          onChange={(e) => { setApprovalStatus(e.target.value); setPage(1) }}
          className="h-10 rounded-xl border border-line bg-canvas px-3 text-sm font-medium cursor-pointer"
        >
          <option value="all">Mọi trạng thái duyệt</option>
          <option value="pending">Chờ duyệt</option>
          <option value="approved">Đã duyệt</option>
          <option value="rejected">Bị từ chối</option>
        </select>
      </div>

      <div className="rounded-2xl border border-line bg-surface shadow-xs overflow-hidden">
        <div tabIndex={0} role="region" aria-label="Bảng kiểm duyệt tin tuyển dụng" className="responsive-table-wrapper">
          <table className="responsive-table responsive-table-stack text-sm">
            <thead className="bg-surface-muted text-left text-xs font-bold uppercase text-ink-subtle">
              <tr>
                <th className="px-4 py-3.5">Tin tuyển dụng</th>
                <th className="px-4 py-3.5">Người đăng</th>
                <th className="px-4 py-3.5">Lương / Ứng viên</th>
                <th className="px-4 py-3.5">Kiểm duyệt</th>
                <th className="px-4 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-ink-muted">Đang tải...</td>
                </tr>
              ) : projects.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-ink-muted">Không có tin tuyển dụng nào.</td>
                </tr>
              ) : (
                projects.map((p) => {
                  const statusMeta = PROJECT_STATUS_META[p.status || 'open']
                  const approvalMeta = APPROVAL_STATUS_META[p.approvalStatus || 'approved']
                  return (
                    <tr key={p._id} className="hover:bg-canvas/70">
                      <td data-label="Tin tuyển dụng" className="px-4 py-3.5">
                        <div className="text-left">
                          <p className="font-semibold text-ink line-clamp-1">{p.title}</p>
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badgeClasses(statusMeta.tone)}`}>
                              {statusMeta.label}
                            </span>
                            <span className="rounded-full bg-canvas border border-line px-2 py-0.5 text-[11px] text-ink-muted">
                              {p.location?.province || 'Toàn quốc'}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td data-label="Người đăng" className="px-4 py-3.5 text-xs text-ink-muted">
                        <p className="font-semibold text-ink">{p.ownerName}</p>
                        <p>{p.account?.email}</p>
                      </td>
                      <td data-label="Lương / Ứng viên" className="px-4 py-3.5 text-xs">
                        <p className="font-semibold text-ink">{formatSalary(p.salary)}</p>
                        <p className="text-ink-subtle">{p.applicantCount} ứng viên ({p.acceptedCount} đạt)</p>
                      </td>
                      <td data-label="Kiểm duyệt" className="px-4 py-3.5">
                        <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClasses(approvalMeta.tone)}`}>
                          {approvalMeta.label}
                        </span>
                      </td>
                      <td data-label="Thao tác" className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={`/job-detail/${p._id}`}
                            target="_blank"
                            rel="noreferrer"
                            title="Xem tin"
                            className="rounded-lg bg-canvas border border-line p-2 text-ink-muted hover:text-brand"
                          >
                            <EyeIcon className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            title={p.isFeatured ? 'Bỏ ghim nổi bật' : 'Ghim nổi bật'}
                            onClick={() => moderate(p._id, { isFeatured: !p.isFeatured }, p.isFeatured ? 'Đã bỏ ghim nổi bật' : 'Đã ghim nổi bật')}
                            className={`rounded-lg p-2 cursor-pointer ${
                              p.isFeatured ? 'bg-amber-100 text-amber-700' : 'bg-canvas border border-line text-ink-subtle hover:text-amber-600'
                            }`}
                          >
                            {p.isFeatured ? <StarSolidIcon className="h-4 w-4" /> : <StarIcon className="h-4 w-4" />}
                          </button>
                          {p.approvalStatus !== 'approved' && (
                            <button
                              type="button"
                              title="Phê duyệt tin"
                              onClick={() => moderate(p._id, { approvalStatus: 'approved', status: 'open' }, 'Đã phê duyệt tin tuyển dụng')}
                              className="rounded-lg bg-emerald-50 p-2 text-emerald-700 hover:bg-emerald-600 hover:text-white cursor-pointer"
                            >
                              <CheckIcon className="h-4 w-4" />
                            </button>
                          )}
                          {p.approvalStatus !== 'rejected' && (
                            <button
                              type="button"
                              title="Từ chối tin"
                              onClick={() => { setRejectTarget(p); setRejectReason('') }}
                              className="rounded-lg bg-amber-50 p-2 text-amber-700 hover:bg-amber-600 hover:text-white cursor-pointer"
                            >
                              <XMarkIcon className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            title="Gỡ bỏ vĩnh viễn"
                            onClick={() => setDeleteTarget(p)}
                            className="rounded-lg bg-rose-50 p-2 text-rose-600 hover:bg-rose-600 hover:text-white cursor-pointer"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex justify-center">
          <Pagination currentPage={pagination.page} totalPages={pagination.totalPages} onPageChange={setPage} />
        </div>
      )}

      <ConfirmDialog
        open={Boolean(rejectTarget)}
        title="Từ chối tin tuyển dụng?"
        description={`Tin "${rejectTarget?.title || ''}" sẽ bị ẩn khỏi trang công khai và thông báo tới người đăng.`}
        confirmLabel="Từ chối tin"
        variant="danger"
        loading={busy}
        onConfirm={handleConfirmReject}
        onClose={() => setRejectTarget(null)}
      >
        <textarea
          rows={3}
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="Nhập lý do từ chối..."
          className="w-full rounded-xl border border-line bg-surface p-3 text-sm focus:border-brand focus:outline-none"
        />
      </ConfirmDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xoá vĩnh viễn tin tuyển dụng?"
        description={`Tin "${deleteTarget?.title || ''}" sẽ bị xoá hoàn toàn khỏi hệ thống.`}
        confirmLabel="Xoá tin"
        variant="danger"
        loading={busy}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}

export default AdminProjects
