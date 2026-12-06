import React, { useState, useEffect, useCallback, useMemo } from 'react'
import Sidebar from '../components/Sidebar'
import apiFetch from '../services/api'
import { useNavigate, Link } from 'react-router-dom'
import BannerText from '../components/BannerText'
import ConfirmDialog from '../components/ConfirmDialog'
import { toast } from 'react-toastify'
import {
  PencilSquareIcon,
  TrashIcon,
  PlusIcon,
  UsersIcon,
  EyeIcon,
  BriefcaseIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline'
import { formatDateTime } from '../utils/dateTimeUtils'
import {
  APPROVAL_STATUS_META,
  PROJECT_STATUS_META,
  badgeClasses,
  formatSalary
} from '../utils/formatters'

const JobManager = () => {
  const [jobList, setJobList] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const navigate = useNavigate()

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const data = await apiFetch('/projects/my', 'GET')
      setJobList(Array.isArray(data) ? data : [])
    } catch (err) {
      toast.error('Không thể tải danh sách dự án: ' + err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleStatusChange = async (jobId, newStatus) => {
    try {
      await apiFetch(`/projects/my/${jobId}/status`, 'PUT', { status: newStatus })
      setJobList((prev) => prev.map((j) => (j._id === jobId ? { ...j, status: newStatus } : j)))
      toast.success('Đã cập nhật trạng thái tin tuyển dụng')
    } catch (err) {
      toast.error('Cập nhật trạng thái thất bại: ' + err.message)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await apiFetch(`/projects/my/${deleteTarget._id}`, 'DELETE')
      setJobList((prev) => prev.filter((job) => job._id !== deleteTarget._id))
      toast.success('Đã xoá dự án')
      setDeleteTarget(null)
    } catch (err) {
      toast.error('Xoá thất bại: ' + err.message)
    } finally {
      setDeleting(false)
    }
  }

  const stats = useMemo(() => {
    const total = jobList.length
    const open = jobList.filter((j) => j.status === 'open').length
    const totalApplicants = jobList.reduce((acc, j) => acc + (j.applicantStats?.total ?? j.applicants?.length ?? 0), 0)
    const accepted = jobList.reduce((acc, j) => acc + (j.applicantStats?.accepted ?? 0), 0)
    return { total, open, totalApplicants, accepted }
  }, [jobList])

  const filteredJobs = useMemo(() => {
    return jobList.filter((j) => {
      if (statusFilter !== 'all' && j.status !== statusFilter) return false
      if (search.trim() && !j.title?.toLowerCase().includes(search.trim().toLowerCase())) return false
      return true
    })
  }, [jobList, statusFilter, search])

  return (
    <div className="min-h-screen pb-16">
      <BannerText
        title="Quản lý dự án & tin tuyển dụng"
        caption="Theo dõi ứng viên, đổi trạng thái tuyển dụng và cập nhật nội dung dự án nhanh chóng."
      />

      <div className="container-responsive py-8 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <aside className="lg:col-span-3">
            <Sidebar />
          </aside>

          <div className="lg:col-span-9 space-y-6">
            {/* Summary KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              <div className="rounded-2xl border border-line bg-surface p-4 shadow-xs">
                <p className="text-xs font-medium text-ink-subtle">Tổng tin đã đăng</p>
                <p className="mt-1 font-display text-2xl font-bold text-ink">{stats.total}</p>
              </div>
              <div className="rounded-2xl border border-line bg-surface p-4 shadow-xs">
                <p className="text-xs font-medium text-ink-subtle">Đang mở tuyển</p>
                <p className="mt-1 font-display text-2xl font-bold text-emerald-600">{stats.open}</p>
              </div>
              <div className="rounded-2xl border border-line bg-surface p-4 shadow-xs">
                <p className="text-xs font-medium text-ink-subtle">Tổng lượt ứng tuyển</p>
                <p className="mt-1 font-display text-2xl font-bold text-brand">{stats.totalApplicants}</p>
              </div>
              <div className="rounded-2xl border border-line bg-surface p-4 shadow-xs">
                <p className="text-xs font-medium text-ink-subtle">Đã trúng tuyển</p>
                <p className="mt-1 font-display text-2xl font-bold text-amber-600">{stats.accepted}</p>
              </div>
            </div>

            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-xs">
              <div className="flex flex-1 flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Tìm theo tên dự án..."
                    className="h-10 w-full rounded-xl border border-line bg-canvas pl-9 pr-3 text-sm text-ink focus:border-brand focus:outline-none"
                  />
                </div>
                <select
                  aria-label="Lọc theo trạng thái"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-10 rounded-xl border border-line bg-canvas px-3 text-sm font-medium text-ink focus:border-brand focus:outline-none cursor-pointer"
                >
                  <option value="all">Tất cả trạng thái</option>
                  <option value="open">Đang tuyển</option>
                  <option value="in-progress">Đang thực hiện</option>
                  <option value="closed">Đã đóng</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => navigate('/job')}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-dark transition-colors cursor-pointer shrink-0"
              >
                <PlusIcon className="h-4 w-4" aria-hidden="true" />
                Đăng tin mới
              </button>
            </div>

            {/* Job Cards */}
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-32 rounded-2xl border border-line bg-surface animate-pulse" />
                ))}
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-line bg-surface px-6 py-14 text-center">
                <BriefcaseIcon className="mx-auto h-10 w-10 text-ink-subtle" aria-hidden="true" />
                <p className="mt-3 font-display text-lg font-bold text-ink">Chưa có dự án nào</p>
                <p className="mt-1 text-sm text-ink-muted">
                  Tạo tin tuyển dụng mới để tiếp cận ứng viên phù hợp ngay hôm nay.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/job')}
                  className="mt-5 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark cursor-pointer"
                >
                  + Tạo dự án đầu tiên
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredJobs.map((job) => {
                  const statusMeta = PROJECT_STATUS_META[job.status] || PROJECT_STATUS_META.open
                  const approvalMeta = APPROVAL_STATUS_META[job.approvalStatus || 'approved']
                  const statsObj = job.applicantStats || { total: job.applicants?.length || 0, pending: 0, interviewing: 0, accepted: 0 }

                  return (
                    <div
                      key={job._id}
                      className="rounded-2xl border border-line bg-surface p-5 shadow-xs hover:border-brand/40 transition-colors"
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClasses(statusMeta.tone)}`}>
                              {statusMeta.label}
                            </span>
                            {job.approvalStatus && job.approvalStatus !== 'approved' && (
                              <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClasses(approvalMeta.tone)}`}>
                                Kiểm duyệt: {approvalMeta.label}
                              </span>
                            )}
                            <span className="text-xs text-ink-subtle">
                              {formatSalary(job.salary)} • {job.workType === 'online' ? 'Online' : 'Offline'}
                            </span>
                          </div>

                          <Link
                            to={`/job-detail/${job._id}`}
                            className="block font-display text-lg font-bold text-ink hover:text-brand transition-colors"
                          >
                            {job.title || 'Không có tiêu đề'}
                          </Link>

                          <p className="text-xs text-ink-subtle">
                            Cập nhật: {formatDateTime(job.updatedAt || job.createdAt)}
                            {job.rejectionReason ? ` • Lý do từ chối: ${job.rejectionReason}` : ''}
                          </p>

                          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-medium text-ink-muted">
                            <span className="inline-flex items-center gap-1 rounded-lg bg-canvas px-2.5 py-1 border border-line">
                              <UsersIcon className="h-3.5 w-3.5 text-brand" />
                              Ứng tuyển: <strong className="text-ink">{statsObj.total}</strong>
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-amber-800">
                              Chờ duyệt: <strong>{statsObj.pending}</strong>
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-indigo-700">
                              Phỏng vấn: <strong>{statsObj.interviewing}</strong>
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-700">
                              Đã tuyển: <strong>{statsObj.accepted}</strong>
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap md:flex-col items-center md:items-end gap-2.5 shrink-0">
                          <select
                            aria-label={`Đổi trạng thái tin ${job.title}`}
                            value={job.status || 'open'}
                            onChange={(e) => handleStatusChange(job._id, e.target.value)}
                            className="h-9 rounded-xl border border-line bg-canvas px-3 text-xs font-semibold text-ink focus:border-brand focus:outline-none cursor-pointer"
                          >
                            <option value="open">Đang tuyển</option>
                            <option value="in-progress">Đang thực hiện</option>
                            <option value="closed">Đóng tuyển</option>
                          </select>

                          <div className="flex items-center gap-2">
                            <Link
                              to={`/job-detail/${job._id}`}
                              title="Xem & duyệt ứng viên"
                              className="inline-flex items-center gap-1 rounded-xl border border-line bg-canvas px-3 py-2 text-xs font-semibold text-ink hover:bg-surface-muted"
                            >
                              <EyeIcon className="h-4 w-4 text-brand" />
                              Ứng viên
                            </Link>
                            <button
                              type="button"
                              onClick={() => navigate(`/job/${job._id}`)}
                              aria-label="Chỉnh sửa dự án"
                              className="rounded-xl bg-brand-soft p-2 text-brand hover:bg-brand hover:text-white transition-colors cursor-pointer"
                            >
                              <PencilSquareIcon className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(job)}
                              aria-label="Xoá dự án"
                              className="rounded-xl bg-rose-50 p-2 text-rose-600 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xoá tin tuyển dụng?"
        description={`Bạn có chắc muốn xoá vĩnh viễn dự án "${deleteTarget?.title || ''}"? Hành động này không thể hoàn tác.`}
        confirmLabel="Xoá dự án"
        variant="danger"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}

export default JobManager
