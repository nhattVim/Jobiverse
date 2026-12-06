import React, { useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  MapPinIcon,
  CurrencyDollarIcon,
  HeartIcon,
  ClockIcon,
  CheckBadgeIcon,
  BriefcaseIcon
} from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid'
import { toast } from 'react-toastify'
import apiFetch from '../services/api'
import { UserContext } from '../contexts/UserContext'
import { ApplicationStatusContext } from '../contexts/ApplicationStatusContext'
import { resolveAvatarSrc } from '../utils/avatarUtils'
import { APPLICATION_STATUS_META, badgeClasses, formatRelativeDate, formatSalary } from '../utils/formatters'
import { ROUTES } from '../routes/routePaths'

const JobListItem = ({ job, majors = [], specs = [], a = [], b = [] }) => {
  const [isFavorited, setIsFavorited] = useState(false)
  const { user } = useContext(UserContext)
  const { statusMap } = useContext(ApplicationStatusContext)
  const navigate = useNavigate()

  const majorList = majors.length ? majors : a
  const specList = specs.length ? specs : b

  const applicantStatus = statusMap[job?._id]?.status
  const statusMeta = applicantStatus ? APPLICATION_STATUS_META[applicantStatus] : null
  const isOwner = Boolean(user && job?.account?._id === user._id)
  const ownerName = job?.profile?.companyName || job?.profile?.name || 'Nhà tuyển dụng'
  const isVerified = job?.profile?.verificationStatus === 'verified'

  const majorNames = (job.major || [])
    .map((m) => (typeof m === 'object' ? m.name : majorList.find((x) => x._id === m)?.name))
    .filter(Boolean)
    .slice(0, 2)

  const specNames = (job.specialization || [])
    .map((s) => (typeof s === 'object' ? s.name : specList.find((x) => x._id === s)?.name))
    .filter(Boolean)
    .slice(0, 2)

  const handleFavorite = async () => {
    if (!user) {
      toast.info('Vui lòng đăng nhập để lưu việc làm')
      navigate(ROUTES.LOGIN)
      return
    }
    const nextState = !isFavorited
    setIsFavorited(nextState)
    try {
      if (nextState) {
        await apiFetch('/favorites', 'POST', { projectId: job._id })
        toast.success('Đã lưu việc làm')
      } else {
        await apiFetch(`/favorites/${job._id}`, 'DELETE')
        toast.info('Đã bỏ lưu việc làm')
      }
    } catch {
      setIsFavorited(!nextState)
    }
  }

  return (
    <article className="rounded-2xl border border-line bg-surface p-5 shadow-xs transition-all hover:border-brand/40 hover:shadow-md cv-deferred-card">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-4 min-w-0">
          <img
            src={resolveAvatarSrc(job.account?.avatar)}
            onError={(e) => { e.currentTarget.src = '/default-avatar.png' }}
            alt={ownerName}
            width={56}
            height={56}
            loading="lazy"
            className="h-14 w-14 shrink-0 rounded-2xl border border-line bg-canvas object-cover"
          />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {job.isFeatured && (
                <span className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                  Nổi bật
                </span>
              )}
              <span className="rounded-md bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand uppercase">
                {job.workType === 'online' ? 'Online' : 'Offline'}
              </span>
              {job.createdAt && (
                <span className="text-xs text-ink-subtle">{formatRelativeDate(job.createdAt)}</span>
              )}
            </div>

            <h3 className="mt-1.5 font-display text-lg font-bold text-ink">
              <Link to={`/job-detail/${job._id}`} className="hover:text-brand transition-colors">
                {job.title}
              </Link>
            </h3>

            <p className="mt-0.5 flex items-center gap-1 text-sm font-medium text-ink-muted">
              <span className="truncate">{ownerName}</span>
              {isVerified && (
                <CheckBadgeIcon className="h-4 w-4 shrink-0 text-brand" title="Doanh nghiệp đã xác minh" />
              )}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-ink-muted">
              <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                <CurrencyDollarIcon className="h-4 w-4 text-brand" aria-hidden="true" />
                {formatSalary(job.salary)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPinIcon className="h-4 w-4 text-ink-subtle" aria-hidden="true" />
                {job.location?.province || 'Toàn quốc'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BriefcaseIcon className="h-4 w-4 text-ink-subtle" aria-hidden="true" />
                {job.expRequired === 0 || !job.expRequired ? 'Không yêu cầu KN' : `${job.expRequired} năm KN`}
              </span>
              {job.deadline && (
                <span className="inline-flex items-center gap-1.5 text-xs text-ink-subtle">
                  <ClockIcon className="h-4 w-4" aria-hidden="true" />
                  Hạn: {new Date(job.deadline).toLocaleDateString('vi-VN')}
                </span>
              )}
            </div>

            {(majorNames.length > 0 || specNames.length > 0) && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {[...majorNames, ...specNames].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-canvas border border-line px-2.5 py-0.5 text-xs font-medium text-ink-muted"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-line">
          <button
            type="button"
            onClick={handleFavorite}
            aria-label={isFavorited ? 'Bỏ lưu tin' : 'Lưu tin'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-canvas text-brand hover:border-brand hover:bg-brand-soft transition-colors cursor-pointer"
          >
            {isFavorited ? (
              <HeartSolidIcon className="h-5 w-5 text-rose-600 animate-pop" />
            ) : (
              <HeartIcon className="h-5 w-5" />
            )}
          </button>

          {isOwner ? (
            <Link
              to={`/job/${job._id}`}
              className="rounded-xl border border-brand bg-brand-soft px-4 py-2 text-xs sm:text-sm font-semibold text-brand hover:bg-brand hover:text-white transition-colors"
            >
              Chỉnh sửa
            </Link>
          ) : user?.role === 'employer' || user?.role === 'admin' ? (
            <Link
              to={`/job-detail/${job._id}`}
              className="rounded-xl border border-line bg-canvas px-4 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-surface-muted transition-colors"
            >
              Xem chi tiết
            </Link>
          ) : statusMeta ? (
            <span className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${badgeClasses(statusMeta.tone)}`}>
              {statusMeta.label}
            </span>
          ) : (
            <Link
              to={`/job-detail/${job._id}?openApply=true`}
              className="rounded-xl bg-brand px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-brand-dark transition-colors"
            >
              Ứng tuyển
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}

export default JobListItem
