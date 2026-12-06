import React, { useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  MapPinIcon,
  HeartIcon,
  CheckBadgeIcon
} from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid'
import { toast } from 'react-toastify'
import apiFetch from '../services/api'
import { UserContext } from '../contexts/UserContext'
import { ApplicationStatusContext } from '../contexts/ApplicationStatusContext'
import { resolveAvatarSrc } from '../utils/avatarUtils'
import { APPLICATION_STATUS_META, badgeClasses, formatSalary } from '../utils/formatters'
import { ROUTES } from '../routes/routePaths'

const JobCard = ({ job, isFavoritedInitially = false, className = '' }) => {
  const [isFavorited, setIsFavorited] = useState(isFavoritedInitially)
  const { user } = useContext(UserContext)
  const { statusMap } = useContext(ApplicationStatusContext)
  const navigate = useNavigate()

  const applicantStatus = statusMap[job?._id]?.status
  const isOwner = Boolean(user && job?.account?._id === user._id)
  const ownerName = job?.profile?.companyName || job?.profile?.name || 'Nhà tuyển dụng'
  const isVerified = job?.profile?.verificationStatus === 'verified'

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
      toast.error('Không thể cập nhật trạng thái lưu')
    }
  }

  const statusMeta = applicantStatus ? APPLICATION_STATUS_META[applicantStatus] : null

  return (
    <article
      className={`group flex min-h-[340px] flex-col justify-between rounded-2xl border border-line bg-surface p-6 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-brand/40 hover:shadow-md cv-deferred-card ${className}`}
    >
      <div>
        {/* Top: Logo + Save */}
        <div className="flex items-start justify-between gap-3">
          <img
            src={resolveAvatarSrc(job.account?.avatar)}
            onError={(e) => { e.currentTarget.src = '/default-avatar.png' }}
            alt={ownerName}
            width={52}
            height={52}
            loading="lazy"
            className="h-13 w-13 shrink-0 rounded-xl border border-line bg-canvas object-cover"
          />

          <button
            type="button"
            onClick={handleFavorite}
            aria-label={isFavorited ? 'Bỏ lưu việc làm' : 'Lưu việc làm'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-canvas text-ink-muted hover:border-brand hover:text-brand transition-colors cursor-pointer"
          >
            {isFavorited ? (
              <HeartSolidIcon className="h-5 w-5 text-rose-600 animate-pop" aria-hidden="true" />
            ) : (
              <HeartIcon className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Work type & featured label */}
        <div className="mt-5 flex items-center gap-2 text-xs font-semibold">
          <span className="rounded-md bg-brand-soft px-2.5 py-0.5 text-brand">
            {job.workType === 'online' ? 'Online' : 'Offline'}
          </span>
          {job.isFeatured && (
            <span className="rounded-md bg-amber-50 px-2 py-0.5 text-amber-800">
              Nổi bật
            </span>
          )}
        </div>

        {/* Title & Company */}
        <h3 className="mt-3 font-display text-base sm:text-[17px] font-bold leading-snug text-ink">
          <Link
            to={`/job-detail/${job._id}?isFavorited=${isFavorited}`}
            className="line-clamp-2 hover:text-brand transition-colors"
          >
            {job.title}
          </Link>
        </h3>

        <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-muted">
          <span className="truncate">{ownerName}</span>
          {isVerified && (
            <CheckBadgeIcon
              className="h-4 w-4 shrink-0 text-brand"
              title="Doanh nghiệp đã xác minh"
              aria-label="Doanh nghiệp đã xác minh"
            />
          )}
        </p>
      </div>

      {/* Bottom: Salary, Location & CTA */}
      <div className="mt-6 space-y-4 border-t border-line pt-4">
        <div className="flex items-center justify-between gap-2 text-sm">
          <span className="font-display font-bold text-brand">
            {formatSalary(job.salary)}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-ink-subtle truncate">
            <MapPinIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{job.location?.province || 'Toàn quốc'}</span>
          </span>
        </div>

        {isOwner ? (
          <Link
            to={`/job/${job._id}`}
            className="block w-full rounded-xl border border-brand bg-brand-soft py-2.5 text-center text-sm font-semibold text-brand hover:bg-brand hover:text-white transition-colors"
          >
            Chỉnh sửa
          </Link>
        ) : user?.role === 'employer' || user?.role === 'admin' ? (
          <Link
            to={`/job-detail/${job._id}`}
            className="block w-full rounded-xl border border-line bg-canvas py-2.5 text-center text-sm font-semibold text-ink hover:bg-surface-muted transition-colors"
          >
            Xem chi tiết
          </Link>
        ) : statusMeta ? (
          <span
            className={`block w-full rounded-xl border py-2.5 text-center text-xs font-semibold ${badgeClasses(statusMeta.tone)}`}
          >
            {statusMeta.label}
          </span>
        ) : (
          <Link
            to={`/job-detail/${job._id}?openApply=true&isFavorited=${isFavorited}`}
            className="block w-full rounded-xl bg-brand py-2.5 text-center text-sm font-semibold text-white hover:bg-brand-dark transition-colors"
          >
            Ứng tuyển
          </Link>
        )}
      </div>
    </article>
  )
}

export default JobCard
