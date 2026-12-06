import React, { useEffect, useState, useContext, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  CurrencyDollarIcon,
  MapPinIcon,
  CalendarDaysIcon,
  BriefcaseIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline'
import { toast } from 'react-toastify'
import apiFetch from '../services/api'
import BannerText from '../components/BannerText'
import Sidebar from '../components/Sidebar'
import ConfirmDialog from '../components/ConfirmDialog'
import { UserContext } from '../contexts/UserContext'
import { ApplicationStatusContext } from '../contexts/ApplicationStatusContext'
import { formatDateTime } from '../utils/dateTimeUtils'
import { resolveAvatarSrc } from '../utils/avatarUtils'
import { APPLICATION_STATUS_META, badgeClasses, formatSalary } from '../utils/formatters'

const STATUS_TABS = [
  { key: 'all', label: 'Tất cả' },
  { key: 'pending', label: 'Chờ duyệt' },
  { key: 'reviewing', label: 'Đang xem xét' },
  { key: 'interviewing', label: 'Phỏng vấn' },
  { key: 'accepted', label: 'Trúng tuyển' },
  { key: 'rejected', label: 'Chưa phù hợp' }
]

const AppliedJob = () => {
  const { user } = useContext(UserContext)
  const { fetchAppliedStatus } = useContext(ApplicationStatusContext)
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [appliedJobs, setAppliedJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [withdrawTarget, setWithdrawTarget] = useState(null)
  const [withdrawing, setWithdrawing] = useState(false)

  useEffect(() => {
    let ignore = false
    const load = async () => {
      try {
        const [studentData, jobsData] = await Promise.all([
          user?.role === 'student' ? apiFetch('/students/me', 'GET').catch(() => null) : Promise.resolve(null),
          apiFetch('/projects/applied', 'GET').catch(() => [])
        ])
        if (!ignore) {
          setProfile(studentData)
          setAppliedJobs(Array.isArray(jobsData) ? jobsData : [])
        }
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    load()
    return () => { ignore = true }
  }, [user])

  const normalizedApps = useMemo(() => {
    return appliedJobs
      .map((job) => {
        const applicant = job.applicants?.find(
          (a) => a && (a.student === profile?._id || a.student?._id === profile?._id)
        )
        return { job, applicant }
      })
      .filter(({ applicant }) => applicant && applicant.status !== 'invited' && applicant.status !== 'declinedInvitation')
  }, [appliedJobs, profile])

  const visibleApps = useMemo(() => {
    if (filter === 'all') return normalizedApps
    return normalizedApps.filter(({ applicant }) => applicant.status === filter)
  }, [normalizedApps, filter])

  const confirmWithdraw = async () => {
    if (!withdrawTarget) return
    setWithdrawing(true)
    try {
      await apiFetch(`/projects/applied/${withdrawTarget._id}`, 'DELETE')
      setAppliedJobs((prev) => prev.filter((j) => j._id !== withdrawTarget._id))
      fetchAppliedStatus()
      toast.success('Đã rút hồ sơ ứng tuyển')
      setWithdrawTarget(null)
    } catch (err) {
      toast.error('Không thể huỷ ứng tuyển: ' + err.message)
    } finally {
      setWithdrawing(false)
    }
  }

  return (
    <div className="min-h-screen pb-16">
      <BannerText
        title="Việc làm đã ứng tuyển"
        caption="Theo dõi tiến độ duyệt hồ sơ, lịch hẹn phỏng vấn và phản hồi từ nhà tuyển dụng."
      />

      <div className="container-responsive py-8 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <aside className="lg:col-span-3">
            <Sidebar />
          </aside>

          <div className="lg:col-span-9 space-y-5">
            {/* Status Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface p-3 shadow-xs">
              {STATUS_TABS.map((t) => {
                const count =
                  t.key === 'all'
                    ? normalizedApps.length
                    : normalizedApps.filter((x) => x.applicant.status === t.key).length
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setFilter(t.key)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      filter === t.key
                        ? 'bg-brand text-white'
                        : 'bg-canvas text-ink-muted hover:text-ink'
                    }`}
                  >
                    {t.label} ({count})
                  </button>
                )
              })}
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-32 rounded-2xl border border-line bg-surface animate-pulse" />
                ))}
              </div>
            ) : visibleApps.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-line bg-surface px-6 py-16 text-center">
                <BriefcaseIcon className="mx-auto h-10 w-10 text-ink-subtle" aria-hidden="true" />
                <p className="mt-3 font-display text-lg font-bold text-ink">
                  {filter === 'all' ? 'Bạn chưa ứng tuyển công việc nào' : 'Không có hồ sơ ở trạng thái này'}
                </p>
                <p className="mt-1 text-sm text-ink-muted">
                  Khám phá các dự án đang mở tuyển để gửi hồ sơ ngay hôm nay.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/job-list')}
                  className="mt-5 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark cursor-pointer"
                >
                  Tìm việc ngay
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {visibleApps.map(({ job, applicant }) => {
                  const statusMeta = APPLICATION_STATUS_META[applicant.status] || APPLICATION_STATUS_META.pending
                  const canWithdraw = ['pending', 'reviewing', 'rejected'].includes(applicant.status)
                  return (
                    <article
                      key={job._id}
                      className="rounded-2xl border border-line bg-surface p-5 shadow-xs space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex items-start gap-4 min-w-0">
                          <img
                            src={resolveAvatarSrc(job.account?.avatar)}
                            onError={(e) => { e.currentTarget.src = '/default-avatar.png' }}
                            alt={job.profile?.companyName || job.profile?.name || 'Company'}
                            width={52}
                            height={52}
                            className="h-13 w-13 shrink-0 rounded-2xl border border-line bg-canvas object-cover"
                          />
                          <div className="min-w-0">
                            <Link
                              to={`/job-detail/${job._id}`}
                              className="font-display text-lg font-bold text-ink hover:text-brand transition-colors line-clamp-1"
                            >
                              {job.title}
                            </Link>
                            <p className="text-sm font-medium text-ink-muted mt-0.5">
                              {job.profile?.companyName || job.profile?.name || 'Nhà tuyển dụng'}
                            </p>
                            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-ink-muted">
                              <span className="inline-flex items-center gap-1 font-semibold text-ink">
                                <CurrencyDollarIcon className="h-4 w-4 text-brand" />
                                {formatSalary(job.salary)}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <MapPinIcon className="h-4 w-4 text-ink-subtle" />
                                {job.location?.province || 'Toàn quốc'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                          <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${badgeClasses(statusMeta.tone)}`}>
                            {statusMeta.label}
                          </span>
                          <span className="text-xs text-ink-subtle">
                            Nộp: {formatDateTime(applicant.appliedAt)}
                          </span>
                        </div>
                      </div>

                      {applicant.status === 'interviewing' && (applicant.interviewDate || applicant.interviewLocation) && (
                        <div className="flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50 p-3.5 text-sm text-indigo-900">
                          <CalendarDaysIcon className="h-5 w-5 shrink-0 text-indigo-600 mt-0.5" />
                          <div>
                            <p className="font-semibold">Thông tin lịch phỏng vấn</p>
                            <p className="text-xs sm:text-sm mt-0.5">
                              {applicant.interviewDate ? `Thời gian: ${formatDateTime(applicant.interviewDate)}` : ''}
                              {applicant.interviewLocation ? ` • Địa điểm / Link: ${applicant.interviewLocation}` : ''}
                            </p>
                          </div>
                        </div>
                      )}

                      {applicant.employerNote && (
                        <div className="flex items-start gap-2.5 rounded-xl border border-line bg-canvas p-3.5 text-sm text-ink-muted">
                          <ChatBubbleLeftRightIcon className="h-4 w-4 shrink-0 text-brand mt-0.5" />
                          <div>
                            <span className="font-semibold text-ink">Phản hồi từ nhà tuyển dụng: </span>
                            {applicant.employerNote}
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-line pt-3.5">
                        <Link
                          to={`/job-detail/${job._id}`}
                          className="rounded-xl border border-line bg-canvas px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-muted"
                        >
                          Xem tin tuyển dụng
                        </Link>
                        {canWithdraw && (
                          <button
                            type="button"
                            onClick={() => setWithdrawTarget(job)}
                            className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                          >
                            Huỷ ứng tuyển
                          </button>
                        )}
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(withdrawTarget)}
        title="Rút hồ sơ ứng tuyển?"
        description={`Bạn muốn huỷ đơn ứng tuyển vào vị trí "${withdrawTarget?.title || ''}"?`}
        confirmLabel="Xác nhận huỷ"
        variant="danger"
        loading={withdrawing}
        onConfirm={confirmWithdraw}
        onClose={() => setWithdrawTarget(null)}
      />
    </div>
  )
}

export default AppliedJob
