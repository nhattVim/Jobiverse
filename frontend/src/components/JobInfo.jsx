import React, { useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  MapPinIcon,
  CurrencyDollarIcon,
  BriefcaseIcon,
  CalendarDaysIcon,
  UsersIcon,
  TagIcon,
  ClockIcon,
  AcademicCapIcon,
  BuildingLibraryIcon,
  BookOpenIcon,
  HeartIcon,
  FlagIcon,
  CheckBadgeIcon,
  EyeIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid'
import RcmJob from '../components/RcmJob'
import RcmStudent from '../components/RcmStudent'
import ConfirmDialog from '../components/ConfirmDialog'
import { UserContext } from '../contexts/UserContext'
import apiFetch from '../services/api'
import { formatDate } from '../utils/dateUtils'
import { resolveAvatarSrc } from '../utils/avatarUtils'
import { sanitizeHtml } from '../utils/sanitizeHtml'
import {
  APPLICATION_STATUS_META,
  PROJECT_STATUS_META,
  REPORT_REASON_LABELS,
  badgeClasses,
  formatSalary
} from '../utils/formatters'
import { ROUTES } from '../routes/routePaths'

const JobInfo = ({
  project,
  isOwner,
  applicantStatus,
  setIsOpen,
  isFavorited,
  handleFavorite,
  id,
  toast,
  fetchFullProjectData
}) => {
  const { user } = useContext(UserContext)
  const navigate = useNavigate()
  const [reportOpen, setReportOpen] = useState(false)
  const [reportReason, setReportReason] = useState('scam')
  const [reportDetails, setReportDetails] = useState('')
  const [reporting, setReporting] = useState(false)

  const locationText = [project.location?.ward, project.location?.district, project.location?.province]
    .filter(Boolean)
    .join(', ')

  const avatarSrc = resolveAvatarSrc(project.account?.avatar)
  const invitedStudentIds =
    project?.applicants
      ?.filter((a) => a.status === 'invited' || a.status === 'declinedInvitation')
      ?.map((a) => a.student?._id) || []

  const appMeta = applicantStatus ? APPLICATION_STATUS_META[applicantStatus] : null
  const projStatusMeta = PROJECT_STATUS_META[project.status] || PROJECT_STATUS_META.open
  const isVerified = project.profile?.verificationStatus === 'verified'

  const handleOpenApply = () => {
    if (!user) {
      toast.info('Vui lòng đăng nhập tài khoản ứng viên để ứng tuyển')
      navigate(ROUTES.LOGIN)
      return
    }
    setIsOpen(true)
  }

  const handleReportSubmit = async () => {
    if (!user) {
      toast.info('Vui lòng đăng nhập để báo cáo tin tuyển dụng')
      navigate(ROUTES.LOGIN)
      return
    }
    setReporting(true)
    try {
      const res = await apiFetch('/reports', 'POST', {
        projectId: project._id,
        reason: reportReason,
        details: reportDetails.trim()
      })
      toast.success(res?.message || 'Đã gửi báo cáo vi phạm')
      setReportOpen(false)
      setReportDetails('')
    } catch (err) {
      toast.error(err.message || 'Không thể gửi báo cáo')
    } finally {
      setReporting(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Main Column */}
        <div className="lg:col-span-8 space-y-6">
          {/* Top Header Card */}
          <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-xs">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${badgeClasses(projStatusMeta.tone)}`}>
                {projStatusMeta.label}
              </span>
              <span className="rounded-full bg-brand-soft px-3 py-0.5 text-xs font-semibold text-brand uppercase">
                {project.workType === 'online' ? 'Online' : 'Offline'}
              </span>
              {project.viewsCount > 0 && (
                <span className="inline-flex items-center gap-1 text-xs text-ink-subtle ml-auto">
                  <EyeIcon className="h-4 w-4" aria-hidden="true" />
                  {project.viewsCount} lượt xem
                </span>
              )}
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink leading-snug">
              {project.title}
            </h2>

            <div className="mt-6 grid gap-4 sm:grid-cols-3 rounded-2xl bg-canvas p-4 border border-line">
              <InfoBox
                icon={<CurrencyDollarIcon className="h-5 w-5 text-white" />}
                label="Mức thu nhập"
                value={formatSalary(project.salary)}
              />
              <InfoBox
                icon={<MapPinIcon className="h-5 w-5 text-white" />}
                label="Địa điểm"
                value={project.location?.province || 'Toàn quốc'}
              />
              <InfoBox
                icon={<BriefcaseIcon className="h-5 w-5 text-white" />}
                label="Kinh nghiệm"
                value={project.expRequired ? `${project.expRequired} năm` : 'Không yêu cầu'}
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex items-center gap-1.5 rounded-xl bg-brand-soft px-3.5 py-2 text-xs sm:text-sm font-semibold text-brand">
                <CalendarDaysIcon className="h-4 w-4" aria-hidden="true" />
                {project.deadline ? `Hạn nộp: ${formatDate(project.deadline)}` : 'Đang mở tuyển'}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {isOwner ? (
                  <Link
                    to={`/job/${project._id}`}
                    className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark transition-colors"
                  >
                    Chỉnh sửa tin
                  </Link>
                ) : user?.role === 'employer' || user?.role === 'admin' ? (
                  <span className="rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm font-medium text-ink-muted">
                    Chế độ xem
                  </span>
                ) : applicantStatus === 'rejected' ? (
                  <button
                    type="button"
                    onClick={handleOpenApply}
                    className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark transition-colors cursor-pointer"
                  >
                    Ứng tuyển lại
                  </button>
                ) : appMeta ? (
                  <span className={`rounded-xl border px-4 py-2.5 text-sm font-semibold ${badgeClasses(appMeta.tone)}`}>
                    {appMeta.label}
                  </span>
                ) : project.status !== 'open' ? (
                  <span className="rounded-xl border border-line bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-600">
                    Ngừng nhận hồ sơ
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleOpenApply}
                    className="rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark transition-colors cursor-pointer"
                  >
                    Ứng tuyển ngay
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleFavorite}
                  aria-label={isFavorited ? 'Bỏ lưu tin' : 'Lưu tin'}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-canvas text-brand hover:border-brand hover:bg-brand-soft transition-colors cursor-pointer"
                >
                  {isFavorited ? (
                    <HeartSolidIcon className="h-5 w-5 text-rose-600 animate-pop" />
                  ) : (
                    <HeartIcon className="h-5 w-5" />
                  )}
                </button>

                {!isOwner && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!user) {
                        toast.info('Vui lòng đăng nhập để báo cáo tin tuyển dụng')
                        navigate(ROUTES.LOGIN)
                        return
                      }
                      setReportOpen(true)
                    }}
                    title="Báo cáo tin vi phạm"
                    aria-label="Báo cáo tin vi phạm"
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-canvas text-ink-muted hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    <FlagIcon className="h-5 w-5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-xs space-y-6">
            <SectionHeader title="Chi tiết tin tuyển dụng" />

            {project.description && (
              <div>
                <h4 className="mb-2 font-display text-base font-bold text-ink">Mô tả công việc</h4>
                <div
                  className="tinymce-content text-sm leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(project.description) }}
                />
              </div>
            )}

            {project.content && (
              <div>
                <h4 className="mb-2 font-display text-base font-bold text-ink">Yêu cầu & Quyền lợi</h4>
                <div
                  className="tinymce-content text-sm leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(project.content) }}
                />
              </div>
            )}

            {locationText && (
              <div>
                <h4 className="mb-1.5 font-display text-base font-bold text-ink">Địa điểm làm việc</h4>
                <p className="text-sm text-ink-muted">{locationText}</p>
              </div>
            )}

            {project.workingTime && (
              <div>
                <h4 className="mb-1.5 font-display text-base font-bold text-ink">Thời gian làm việc</h4>
                <p className="text-sm text-ink-muted">{project.workingTime}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          {/* Owner / Company Card */}
          <div className="rounded-3xl border border-line bg-surface p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-3.5">
              <img
                src={avatarSrc}
                onError={(e) => { e.currentTarget.src = '/default-avatar.png' }}
                alt="Avatar"
                width={56}
                height={56}
                className="h-14 w-14 shrink-0 rounded-2xl border border-line bg-canvas object-cover"
              />
              <div className="min-w-0">
                <h3 className="flex items-center gap-1.5 font-display text-lg font-bold text-ink truncate">
                  <span className="truncate">
                    {project.account?.role === 'employer'
                      ? project.profile?.companyName
                      : project.profile?.name || 'Người đăng tuyển'}
                  </span>
                  {isVerified && (
                    <CheckBadgeIcon className="h-5 w-5 shrink-0 text-brand" title="Doanh nghiệp đã xác minh" />
                  )}
                </h3>
                <p className="text-xs text-ink-muted truncate">{project.account?.email || ''}</p>
              </div>
            </div>

            {project.account?.role === 'employer' ? (
              <div className="space-y-4">
                <ul className="space-y-2.5 text-sm">
                  <DetailRow
                    icon={<UsersIcon className="h-4 w-4 text-brand" />}
                    label="Quy mô"
                    value={project.profile?.businessScale === 'Companies' ? 'Doanh nghiệp' : 'Cá nhân'}
                  />
                  <DetailRow
                    icon={<TagIcon className="h-4 w-4 text-brand" />}
                    label="Lĩnh vực"
                    value={project.profile?.industry || 'Chưa cập nhật'}
                  />
                  <DetailRow
                    icon={<MapPinIcon className="h-4 w-4 text-brand" />}
                    label="Trụ sở"
                    value={project.profile?.address || 'Chưa cập nhật'}
                  />
                </ul>
                <Link
                  to={`/employer-detail/${project.account?._id}`}
                  className="block w-full rounded-xl border border-brand bg-brand-soft py-2.5 text-center text-sm font-semibold text-brand hover:bg-brand hover:text-white transition-colors"
                >
                  Xem trang doanh nghiệp
                </Link>
              </div>
            ) : (
              <ul className="space-y-2.5 text-sm">
                <DetailRow
                  icon={<BuildingLibraryIcon className="h-4 w-4 text-brand" />}
                  label="Trường"
                  value={project.profile?.university || 'Chưa cập nhật'}
                />
                <DetailRow
                  icon={<BookOpenIcon className="h-4 w-4 text-brand" />}
                  label="Ngành"
                  value={project.profile?.major?.name || 'Chưa cập nhật'}
                />
                <DetailRow
                  icon={<TagIcon className="h-4 w-4 text-brand" />}
                  label="Chuyên ngành"
                  value={project.profile?.specialization?.name || 'Chưa cập nhật'}
                />
              </ul>
            )}
          </div>

          {/* General Info */}
          <div className="rounded-3xl border border-line bg-surface p-6 shadow-xs">
            <h3 className="font-display text-base font-bold text-ink mb-4">Thông tin chung</h3>
            <ul className="space-y-3 text-sm">
              <DetailRow
                icon={<AcademicCapIcon className="h-4 w-4 text-brand" />}
                label="Học vấn"
                value={project.education || 'Không yêu cầu'}
              />
              <DetailRow
                icon={<BookOpenIcon className="h-4 w-4 text-brand" />}
                label="GPA tối thiểu"
                value={project.gpa || 'Không yêu cầu'}
              />
              <DetailRow
                icon={<UserGroupIcon className="h-4 w-4 text-brand" />}
                label="Số lượng tuyển"
                value={`${project.hiringCount || 1} người`}
              />
              <DetailRow
                icon={<ClockIcon className="h-4 w-4 text-brand" />}
                label="Hình thức"
                value={project.workType === 'online' ? 'Online' : 'Offline'}
              />
            </ul>
          </div>
        </aside>
      </div>

      {!isOwner && (
        <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-xs">
          <RcmJob id={project._id} title={<SectionHeader title="Việc làm tương tự" />} />
        </div>
      )}

      {isOwner && (
        <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-xs">
          <RcmStudent
            id={project._id}
            title={<SectionHeader title="Ứng viên phù hợp được đề xuất" />}
            isOwner={isOwner}
            projectId={id}
            toast={toast}
            reload={fetchFullProjectData}
            invitedStudentIds={invitedStudentIds}
          />
        </div>
      )}

      {/* Report Job Dialog */}
      <ConfirmDialog
        open={reportOpen}
        title="Báo cáo tin tuyển dụng vi phạm"
        description="Phản ánh của bạn sẽ được gửi trực tiếp đến đội ngũ quản trị viên để xác minh và xử lý."
        confirmLabel="Gửi báo cáo"
        variant="danger"
        loading={reporting}
        onConfirm={handleReportSubmit}
        onClose={() => setReportOpen(false)}
      >
        <div className="space-y-3">
          <div>
            <label htmlFor="report-reason" className="mb-1 block text-xs font-semibold text-ink">
              Lý do báo cáo
            </label>
            <select
              id="report-reason"
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="input-field input-field-focus w-full"
            >
              {Object.entries(REPORT_REASON_LABELS).map(([k, label]) => (
                <option key={k} value={k}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="report-details" className="mb-1 block text-xs font-semibold text-ink">
              Mô tả thêm (tùy chọn)
            </label>
            <textarea
              id="report-details"
              rows={3}
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Cung cấp thêm bằng chứng hoặc nội dung bất thường..."
              className="w-full rounded-xl border border-line bg-surface p-3 text-sm text-ink focus:border-brand focus:outline-none"
            />
          </div>
        </div>
      </ConfirmDialog>
    </div>
  )
}

const InfoBox = ({ icon, label, value }) => (
  <div className="flex items-center gap-3">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand">
      {icon}
    </div>
    <div className="min-w-0">
      <p className="text-xs text-ink-subtle">{label}</p>
      <p className="font-display text-sm font-bold text-ink truncate">{value}</p>
    </div>
  </div>
)

const SectionHeader = ({ title }) => (
  <div className="flex items-center gap-2.5">
    <span className="h-6 w-1.5 rounded-full bg-brand" aria-hidden="true" />
    <h3 className="font-display text-xl font-bold text-ink">{title}</h3>
  </div>
)

const DetailRow = ({ icon, label, value }) => (
  <li className="flex items-center justify-between gap-3">
    <span className="flex items-center gap-2 text-ink-muted shrink-0">
      {icon}
      <span>{label}</span>
    </span>
    <span className="font-semibold text-ink text-right truncate">{value}</span>
  </li>
)

export default JobInfo
