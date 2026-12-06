import React, { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  CurrencyDollarIcon,
  MapPinIcon,
  CheckIcon,
  XMarkIcon,
  InboxIcon
} from '@heroicons/react/24/outline'
import Sidebar from '../components/Sidebar'
import BannerText from '../components/BannerText'
import apiFetch from '../services/api'
import { formatDateTime } from '../utils/dateTimeUtils'
import { resolveAvatarSrc } from '../utils/avatarUtils'
import { formatSalary } from '../utils/formatters'

const JobInvites = () => {
  const [jobList, setJobList] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const data = await apiFetch('/projects/invitations', 'GET')
      setJobList(Array.isArray(data) ? data : [])
    } catch (err) {
      toast.error('Không thể tải danh sách lời mời: ' + err.message)
      setJobList([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleInviteResponse = async (jobId, action) => {
    setBusyId(jobId)
    try {
      await apiFetch(`/projects/invitations/${jobId}/${action}`, 'POST')
      toast.success(
        action === 'accept'
          ? 'Bạn đã chấp nhận lời mời tham gia dự án!'
          : 'Bạn đã từ chối lời mời.'
      )
      loadData()
    } catch (error) {
      toast.error(error.message || 'Thao tác thất bại, vui lòng thử lại')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="min-h-screen pb-16">
      <BannerText
        title="Lời mời công việc"
        caption="Các doanh nghiệp và chủ dự án đã xem hồ sơ năng lực và chủ động mời bạn tham gia."
      />

      <div className="container-responsive py-8 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <aside className="lg:col-span-3">
            <Sidebar />
          </aside>

          <div className="lg:col-span-9 space-y-4">
            {loading ? (
              <div className="space-y-4">
                {[1, 2].map((i) => (
                  <div key={i} className="h-32 rounded-2xl border border-line bg-surface animate-pulse" />
                ))}
              </div>
            ) : jobList.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-line bg-surface px-6 py-16 text-center">
                <InboxIcon className="mx-auto h-10 w-10 text-ink-subtle" aria-hidden="true" />
                <p className="mt-3 font-display text-lg font-bold text-ink">
                  Chưa có lời mời công việc nào
                </p>
                <p className="mt-1 text-sm text-ink-muted">
                  Hoàn thiện hồ sơ, thiết lập CV mặc định để nhà tuyển dụng dễ dàng tìm thấy và gửi lời mời cho bạn.
                </p>
              </div>
            ) : (
              jobList.map((job) => (
                <article
                  key={job._id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5 shadow-xs"
                >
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
                      <p className="text-sm text-ink-muted mt-0.5">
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
                        {job.applicants?.[0]?.appliedAt && (
                          <span className="text-xs text-ink-subtle">
                            Mời lúc: {formatDateTime(job.applicants[0].appliedAt)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      disabled={busyId === job._id}
                      onClick={() => handleInviteResponse(job._id, 'accept')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <CheckIcon className="h-4 w-4" aria-hidden="true" />
                      Chấp nhận
                    </button>
                    <button
                      type="button"
                      disabled={busyId === job._id}
                      onClick={() => handleInviteResponse(job._id, 'reject')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs sm:text-sm font-semibold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <XMarkIcon className="h-4 w-4" aria-hidden="true" />
                      Từ chối
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default JobInvites
