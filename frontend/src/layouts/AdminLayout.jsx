import React, { useState, useContext } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import {
  Squares2X2Icon,
  UsersIcon,
  BuildingOffice2Icon,
  BriefcaseIcon,
  TagIcon,
  FlagIcon,
  EnvelopeIcon,
  MegaphoneIcon,
  Bars3Icon,
  XMarkIcon,
  ArrowLeftOnRectangleIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline'
import Logo2 from '../assets/Logo2.svg'
import { ROUTES } from '../routes/routePaths'
import { UserContext } from '../contexts/UserContext'
import apiFetch from '../services/api'

const NAV_ITEMS = [
  { to: ROUTES.ADMIN, label: 'Tổng quan', icon: Squares2X2Icon, exact: true },
  { to: ROUTES.ADMIN_ACCOUNTS, label: 'Quản lý tài khoản', icon: UsersIcon },
  { to: ROUTES.ADMIN_EMPLOYERS, label: 'Xác minh doanh nghiệp', icon: BuildingOffice2Icon },
  { to: ROUTES.ADMIN_PROJECTS, label: 'Kiểm duyệt tin đăng', icon: BriefcaseIcon },
  { to: ROUTES.ADMIN_CATEGORIES, label: 'Ngành & Chuyên ngành', icon: TagIcon },
  { to: ROUTES.ADMIN_REPORTS, label: 'Báo cáo vi phạm', icon: FlagIcon },
  { to: ROUTES.ADMIN_CONTACTS, label: 'Liên hệ & Bản tin', icon: EnvelopeIcon },
  { to: ROUTES.ADMIN_NOTIFICATIONS, label: 'Thông báo hệ thống', icon: MegaphoneIcon }
]

const AdminLayout = () => {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, clearUser } = useContext(UserContext)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = async () => {
    try {
      await apiFetch('/logout', 'POST')
    } catch {
      // ignore
    } finally {
      clearUser()
      navigate(ROUTES.LOGIN)
    }
  }

  const isActive = (item) =>
    item.exact ? pathname === item.to : pathname.startsWith(item.to)

  const renderSidebarLinks = () => (
    <nav aria-label="Menu quản trị" className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon
        const active = isActive(item)
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={() => setSidebarOpen(false)}
            aria-current={active ? 'page' : undefined}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
              active
                ? 'bg-brand text-white shadow-xs'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )

  return (
    <div className="min-h-dvh bg-canvas text-ink flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-68 lg:flex-col lg:fixed lg:inset-y-0 bg-ink text-white border-r border-slate-800">
        <div className="flex h-16 items-center justify-between px-5 border-b border-slate-800">
          <Link to={ROUTES.ADMIN} className="flex items-center gap-2.5">
            <img src={Logo2} alt="Jobiverse" width={116} height={28} className="h-7 w-auto brightness-0 invert" />
            <span className="rounded-md bg-accent px-2 py-0.5 text-[10px] font-extrabold uppercase text-slate-950">
              Admin
            </span>
          </Link>
        </div>

        {renderSidebarLinks()}

        <div className="border-t border-slate-800 p-3 space-y-1.5">
          <Link
            to={ROUTES.HOME}
            className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <GlobeAltIcon className="h-5 w-5" aria-hidden="true" />
            Xem trang người dùng
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-300 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer"
          >
            <ArrowLeftOnRectangleIcon className="h-5 w-5" aria-hidden="true" />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-ink text-white shadow-2xl">
            <div className="flex h-16 items-center justify-between px-5 border-b border-slate-800">
              <span className="font-display text-base font-bold">Jobiverse Admin</span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Đóng menu"
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 cursor-pointer"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
            {renderSidebarLinks()}
            <div className="border-t border-slate-800 p-3 space-y-1.5">
              <Link
                to={ROUTES.HOME}
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/10"
              >
                <GlobeAltIcon className="h-5 w-5" />
                Xem trang người dùng
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-300 hover:bg-rose-500/15 cursor-pointer"
              >
                <ArrowLeftOnRectangleIcon className="h-5 w-5" />
                Đăng xuất
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col lg:pl-68 min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-surface/95 backdrop-blur-md px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Mở menu quản trị"
              className="rounded-xl border border-line p-2 text-ink hover:bg-surface-muted lg:hidden cursor-pointer"
            >
              <Bars3Icon className="h-5 w-5" />
            </button>
            <h1 className="font-display text-base sm:text-lg font-bold text-ink">
              {NAV_ITEMS.find((i) => isActive(i))?.label || 'Quản trị hệ thống'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-ink">{user?.name || 'Quản trị viên'}</p>
              <p className="text-[11px] text-ink-subtle">{user?.email}</p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-xs font-bold text-white">
              AD
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  )
}

export default AdminLayout
