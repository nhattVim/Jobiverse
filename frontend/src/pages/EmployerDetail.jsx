import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowUpRightIcon,
  BriefcaseIcon,
  CurrencyDollarIcon,
  MapPinIcon,
  CheckBadgeIcon,
  EnvelopeIcon,
  TagIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline'
import apiFetch from '../services/api'
import { resolveAvatarSrc } from '../utils/avatarUtils'
import { formatSalary } from '../utils/formatters'

const EmployerDetail = () => {
  const { id } = useParams()
  const [employerDetail, setEmployerDetail] = useState(null)
  const [jobsOfEmployer, setJobsOfEmployer] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let ignore = false
    Promise.all([
      apiFetch(`/employers/${id}`, 'GET').catch(() => null),
      apiFetch(`/projects/employer/${id}`, 'GET').catch(() => [])
    ])
      .then(([employerRes, jobsRes]) => {
        if (ignore) return
        setEmployerDetail(employerRes)
        setJobsOfEmployer(Array.isArray(jobsRes) ? jobsRes : [])
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => { ignore = true }
  }, [id])

  if (loading) {
    return (
      <div className="container-responsive py-12">
        <div className="h-44 rounded-3xl bg-surface border border-line animate-pulse" />
      </div>
    )
  }

  if (!employerDetail) {
    return (
      <div className="container-responsive py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-ink">Không tìm thấy hồ sơ doanh nghiệp</h1>
      </div>
    )
  }

  const avatarSrc = resolveAvatarSrc(employerDetail.account?.avatar)
  const isVerified = employerDetail.verificationStatus === 'verified'

  return (
    <div className="pb-16">
      {/* Header Banner */}
      <section className="pt-6 pb-2">
        <div className="container-responsive">
          <div className="rounded-3xl bg-gradient-blue-right p-6 sm:p-10 text-white shadow-lg">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <img
                src={avatarSrc}
                onError={(e) => { e.currentTarget.src = '/default-avatar.png' }}
                alt={employerDetail.companyName}
                width={112}
                height={112}
                className="h-24 w-24 sm:h-28 sm:w-28 shrink-0 rounded-2xl border-2 border-white/80 bg-white object-cover"
              />
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold">
                    {employerDetail.companyName}
                  </h1>
                  {isVerified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-300/40 px-3 py-0.5 text-xs font-semibold text-emerald-100">
                      <CheckBadgeIcon className="h-4 w-4" />
                      Đã xác minh
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-blue-100">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPinIcon className="h-4 w-4" />
                    {employerDetail.address}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <BriefcaseIcon className="h-4 w-4" />
                    {jobsOfEmployer.length} vị trí đang tuyển
                  </span>
                </div>

                <a
                  href="#current-job"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-400 transition-colors"
                >
                  Xem các vị trí đang tuyển
                  <ArrowUpRightIcon className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-8 sm:py-12">
        <div className="container-responsive">
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-8 space-y-6">
              <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-xs">
                <h2 className="font-display text-xl font-bold text-ink border-b border-line pb-3.5">
                  Giới thiệu doanh nghiệp
                </h2>
                <p className="mt-4 whitespace-pre-line text-sm sm:text-base leading-relaxed text-ink-muted">
                  {employerDetail.companyInfo || 'Doanh nghiệp chưa cập nhật mô tả chi tiết.'}
                </p>
              </div>

              <div id="current-job" className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-xs space-y-4">
                <h2 className="font-display text-xl font-bold text-ink border-b border-line pb-3.5">
                  Vị trí đang tuyển dụng ({jobsOfEmployer.length})
                </h2>

                {jobsOfEmployer.length === 0 ? (
                  <p className="py-6 text-center text-sm text-ink-muted">
                    Hiện chưa có tin tuyển dụng nào đang mở.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {jobsOfEmployer.map((job) => (
                      <div
                        key={job._id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-line bg-canvas p-5 hover:border-brand/40 transition-colors"
                      >
                        <div className="min-w-0">
                          <span className="inline-block rounded-md bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand uppercase">
                            {job.workType === 'online' ? 'Online' : 'Offline'}
                          </span>
                          <h3 className="mt-1.5 font-display text-lg font-bold text-ink">
                            <Link to={`/job-detail/${job._id}`} className="hover:text-brand">
                              {job.title}
                            </Link>
                          </h3>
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
                        <Link
                          to={`/job-detail/${job._id}?openApply=true`}
                          className="rounded-xl bg-brand px-4 py-2.5 text-center text-xs sm:text-sm font-semibold text-white hover:bg-brand-dark shrink-0"
                        >
                          Ứng tuyển
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <aside className="lg:col-span-4 lg:sticky lg:top-24">
              <div className="rounded-3xl border border-line bg-surface p-6 shadow-xs space-y-4">
                <h2 className="font-display text-lg font-bold text-ink border-b border-line pb-3">
                  Thông tin chung
                </h2>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-start gap-2.5 text-ink-muted">
                    <MapPinIcon className="h-5 w-5 text-brand shrink-0 mt-0.5" />
                    <span><strong className="text-ink">Địa chỉ:</strong> {employerDetail.address}</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-ink-muted">
                    <TagIcon className="h-5 w-5 text-brand shrink-0 mt-0.5" />
                    <span><strong className="text-ink">Lĩnh vực:</strong> {employerDetail.industry}</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-ink-muted">
                    <EnvelopeIcon className="h-5 w-5 text-brand shrink-0 mt-0.5" />
                    <span><strong className="text-ink">Email:</strong> {employerDetail.account?.email}</span>
                  </li>
                  {employerDetail.website && (
                    <li className="flex items-start gap-2.5 text-ink-muted">
                      <GlobeAltIcon className="h-5 w-5 text-brand shrink-0 mt-0.5" />
                      <a
                        href={employerDetail.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand hover:underline truncate"
                      >
                        {employerDetail.website}
                      </a>
                    </li>
                  )}
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  )
}

export default EmployerDetail
