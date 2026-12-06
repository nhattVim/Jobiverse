import React, { useRef, useContext } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { UserContext } from '../contexts/UserContext'
import { ROUTES } from '../routes/routePaths'
import apiFetch from '../services/api'
import { toast } from 'react-toastify'
import {
  ArchiveBoxIcon,
  ArrowUpCircleIcon,
  BriefcaseIcon,
  CameraIcon,
  DocumentTextIcon,
  HeartIcon,
  UserIcon,
  ShieldCheckIcon,
  BellIcon,
  Squares2X2Icon
} from '@heroicons/react/24/outline'

const Sidebar = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const { user, updateTimestamp } = useContext(UserContext)

  if (!user) return null

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 3 * 1024 * 1024) {
      toast.error('Ảnh đại diện tối đa 3MB')
      return
    }
    const formData = new FormData()
    formData.append('avatar', file)
    try {
      await apiFetch('/account/avatar', 'PUT', formData)
      updateTimestamp()
      toast.success('Đã cập nhật ảnh đại diện')
    } catch (err) {
      toast.error(err.message || 'Lỗi khi tải ảnh đại diện')
    }
  }

  const menuItems = [
    ...(user.role === 'admin'
      ? [{ path: ROUTES.ADMIN, icon: Squares2X2Icon, label: 'Bảng quản trị Admin' }]
      : []),
    { path: ROUTES.SET_INFORMATION, icon: UserIcon, label: 'Thông tin cá nhân' },
    { path: ROUTES.NOTIFY, icon: BellIcon, label: 'Thông báo' },
    ...(user.role === 'student'
      ? [{ path: ROUTES.CV_MANAGER, icon: DocumentTextIcon, label: 'CV của tôi' }]
      : []),
    { path: ROUTES.JOB_MANAGER, icon: ArrowUpCircleIcon, label: 'Dự án đã đăng' },
    { path: ROUTES.SAVED_JOB, icon: HeartIcon, label: 'Việc làm đã lưu' },
    ...(user.role === 'student'
      ? [
        { path: ROUTES.APPLIED_JOB, icon: BriefcaseIcon, label: 'Việc làm đã ứng tuyển' },
        { path: ROUTES.JOB_INVITES, icon: ArchiveBoxIcon, label: 'Lời mời công việc' }
      ]
      : []),
    { path: ROUTES.SECURITY, icon: ShieldCheckIcon, label: 'Cài đặt bảo mật' }
  ]

  return (
    <div className="w-full rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-xs">
      <div className="flex items-center gap-3.5 pb-4 border-b border-line">
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Đổi ảnh đại diện"
            className="group relative block h-13 w-13 rounded-2xl overflow-hidden bg-surface-muted cursor-pointer"
          >
            <img
              src={
                import.meta.env.VITE_API_URL
                  ? `${import.meta.env.VITE_API_URL}/account/avatar?timestamp=${user?.avatarTimestamp || ''}`
                  : '/default-avatar.png'
              }
              onError={(e) => { e.currentTarget.src = '/default-avatar.png' }}
              alt={user?.name || 'Avatar'}
              width={52}
              height={52}
              className="h-full w-full object-cover"
            />
            <span className="absolute inset-0 flex items-center justify-center bg-slate-950/45 opacity-0 group-hover:opacity-100 transition-opacity">
              <CameraIcon className="h-5 w-5 text-white" aria-hidden="true" />
            </span>
          </button>
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        <div className="min-w-0">
          <p className="text-xs font-medium text-ink-subtle">Xin chào,</p>
          <p className="truncate font-display text-sm font-bold text-ink">
            {user?.name || user?.email?.split('@')[0] || 'Người dùng'}
          </p>
          <span className="mt-0.5 inline-block rounded-md bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">
            {user.role === 'admin' ? 'Admin' : user.role === 'employer' ? 'Nhà tuyển dụng' : 'Ứng viên'}
          </span>
        </div>
      </div>

      {/* Horizontal scroll on mobile, vertical stack on lg+ */}
      <nav aria-label="Menu tài khoản" className="mt-4 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
        {menuItems.map((item) => {
          const Icon = item.icon
          const active = location.pathname === item.path
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => navigate(item.path)}
              aria-current={active ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-brand text-white shadow-xs'
                  : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}

export default Sidebar
