import React, { useEffect, useState, useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CurrencyDollarIcon, MapPinIcon, TrashIcon, HeartIcon } from '@heroicons/react/24/outline'
import { toast } from 'react-toastify'
import Sidebar from '../components/Sidebar'
import BannerText from '../components/BannerText'
import apiFetch from '../services/api'
import { formatDateTime } from '../utils/dateTimeUtils'
import { resolveAvatarSrc } from '../utils/avatarUtils'
import { formatSalary } from '../utils/formatters'
import { UserContext } from '../contexts/UserContext'

const SavedJob = () => {
  const [favoriteJobs, setFavoriteJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const { user } = useContext(UserContext)
  const navigate = useNavigate()

  useEffect(() => {
    let ignore = false
    apiFetch('/favorites', 'GET')
      .then((data) => {
        if (!ignore) setFavoriteJobs(Array.isArray(data) ? data : [])
      })
      .catch(() => {
        if (!ignore) toast.error('Không thể tải danh sách việc đã lưu')
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => { ignore = true }
  }, [])

  const handleDelete = async (projectId) => {
    try {
      await apiFetch(`/favorites/${projectId}`, 'DELETE')
      setFavoriteJobs((prev) => prev.filter((item) => item.project?._id !== projectId))
      toast.info('Đã bỏ lưu việc làm')
    } catch (err) {
      toast.error('Không thể bỏ lưu: ' + err.message)
    }
  }

  return (
    <div className="min-h-screen pb-16">
      <BannerText
        title="Việc làm đã lưu"
        caption="Xem lại những dự án bạn đang quan tâm và ứng tuyển kịp thời trước hạn nộp hồ sơ."
      />

      <div className="container-responsive py-8 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <aside className="lg:col-span-3">
            <Sidebar />
          </aside>

          <div className="lg:col-span-9 space-y-4">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-28 rounded-2xl border border-line bg-surface animate-pulse" />
                ))}
              </div>
            ) : favoriteJobs.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-line bg-surface px-6 py-16 text-center">
                <HeartIcon className="mx-auto h-10 w-10 text-ink-subtle" aria-hidden="true" />
                <p className="mt-3 font-display text-lg font-bold text-ink">Chưa có việc làm nào được lưu</p>
                <p className="mt-1 text-sm text-ink-muted">
                  Nhấn vào biểu tượng trái tim ở bất kỳ tin tuyển dụng nào để lưu lại xem sau.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/job-list')}
                  className="mt-5 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark cursor-pointer"
                >
                  Khám phá việc làm
                </button>
              </div>
            ) : (
              favoriteJobs.map((item) => {
                const job = item.project
                if (!job) return null
                return (
                  <article
                    key={item._id || job._id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5 shadow-xs hover:border-brand/40 transition-colors"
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
                          to={`/job-detail/${job._id}?isFavorited=true`}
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
                          <span className="text-xs text-ink-subtle">
                            Đã lưu: {formatDateTime(item.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      {user?.role === 'student' ? (
                        <Link
                          to={`/job-detail/${job._id}?openApply=true&isFavorited=true`}
                          className="rounded-xl bg-brand px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-brand-dark transition-colors"
                        >
                          Ứng tuyển ngay
                        </Link>
                      ) : (
                        <Link
                          to={`/job-detail/${job._id}?isFavorited=true`}
                          className="rounded-xl border border-line bg-canvas px-4 py-2.5 text-xs sm:text-sm font-semibold text-ink hover:bg-surface-muted"
                        >
                          Xem chi tiết
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(job._id)}
                        aria-label="Bỏ lưu tin tuyển dụng"
                        className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>
                  </article>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default SavedJob
