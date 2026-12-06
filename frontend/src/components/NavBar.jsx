import React, { useEffect, useState, useContext, useRef } from 'react'
import Logo2 from '../assets/Logo2.svg'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Bars3Icon,
  BellIcon,
  ChevronDownIcon,
  PlusIcon,
  ShieldCheckIcon,
  XMarkIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline'
import { ROUTES } from '../routes/routePaths'
import apiFetch from '../services/api'
import { UserContext } from '../contexts/UserContext'

const NavBar = () => {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { user, clearUser } = useContext(UserContext)

  const [mobileOpen, setMobileOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState(null)
  const [notiCount, setNotiCount] = useState(0)
  const [scrolled, setScrolled] = useState(false)
  const navRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false)
    setOpenMenu(null)
  }, [pathname])

  // Close dropdown on outside click or Esc
  useEffect(() => {
    const onPointerDown = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenu(null)
      }
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null)
        setMobileOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  // Poll unread notifications every 30s (paused when hidden)
  useEffect(() => {
    if (!user) {
      setNotiCount(0)
      return
    }
    let intervalId = null

    const fetchNotifications = async () => {
      try {
        const res = await apiFetch('/notify/unread-count', 'GET')
        setNotiCount(res?.unreadCount || 0)
      } catch {
        // silent fail when offline
      }
    }

    const startPolling = () => {
      clearInterval(intervalId)
      fetchNotifications()
      intervalId = setInterval(fetchNotifications, 30000)
    }

    const onVisibility = () => {
      if (document.visibilityState === 'visible') startPolling()
      else clearInterval(intervalId)
    }

    startPolling()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      clearInterval(intervalId)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [user])

  const handleLogout = async () => {
    try {
      await apiFetch('/logout', 'POST')
    } catch {
      // still clear client session
    } finally {
      clearUser()
      setOpenMenu(null)
      setMobileOpen(false)
      navigate(ROUTES.LOGIN)
    }
  }

  const jobMenuItems = [
    { label: 'Khám phá việc làm', desc: 'Tìm dự án & cơ hội mới nhất', to: ROUTES.JOB_LIST },
    { label: 'Việc làm đã lưu', desc: 'Danh sách tin bạn quan tâm', to: ROUTES.SAVED_JOB, auth: true },
    { label: 'Việc đã ứng tuyển', desc: 'Theo dõi tiến độ & phỏng vấn', to: ROUTES.APPLIED_JOB, role: 'student' },
    { label: 'Đăng tin tuyển dụng', desc: 'Tìm ứng viên cho dự án của bạn', to: ROUTES.CREATE_JOB, auth: true }
  ].filter((item) => (!item.auth || user) && (!item.role || user?.role === item.role))

  const cvMenuItems = [
    { label: 'Quản lý CV', desc: 'Xem, tải về & đặt CV mặc định', to: ROUTES.CV_MANAGER },
    { label: 'Tạo CV trực tuyến', desc: 'Trình tạo CV chuẩn chỉnh', to: ROUTES.CREATE_CV },
    { label: 'Tải lên CV có sẵn', desc: 'Hỗ trợ PDF, DOC, DOCX', to: ROUTES.UPLOAD_CV }
  ]

  const accountMenuItems = [
    ...(user?.role === 'admin' ? [{ label: 'Bảng điều khiển Admin', to: ROUTES.ADMIN, highlight: true }] : []),
    { label: 'Thông tin cá nhân', to: ROUTES.SET_INFORMATION },
    ...(user?.role === 'student' ? [{ label: 'CV của tôi', to: ROUTES.CV_MANAGER }] : []),
    { label: 'Dự án đã đăng', to: ROUTES.JOB_MANAGER },
    { label: 'Việc làm đã lưu', to: ROUTES.SAVED_JOB },
    ...(user?.role === 'student' ? [{ label: 'Lời mời công việc', to: ROUTES.JOB_INVITES }] : []),
    ...(user?.role === 'student' ? [{ label: 'Việc làm đã ứng tuyển', to: ROUTES.APPLIED_JOB }] : []),
    { label: 'Cài đặt bảo mật', to: ROUTES.SECURITY }
  ]

  const isActive = (path) => pathname === path

  return (
    <header
      ref={navRef}
      className={`sticky top-0 z-40 w-full transition-shadow duration-200 border-b ${
        scrolled
          ? 'bg-surface/95 backdrop-blur-md border-line shadow-sm'
          : 'bg-surface border-line/60'
      }`}
    >
      <div className="container-responsive">
        <div className="flex h-16 sm:h-[72px] items-center justify-between gap-4">
          {/* Logo */}
          <Link to={ROUTES.HOME} className="flex items-center shrink-0" aria-label="Jobiverse Trang chủ">
            <img src={Logo2} alt="Jobiverse" width={144} height={36} className="h-8 sm:h-9 w-auto" />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Điều hướng chính" className="hidden lg:flex items-center gap-1">
            <Link
              to={ROUTES.HOME}
              aria-current={isActive(ROUTES.HOME) ? 'page' : undefined}
              className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                isActive(ROUTES.HOME)
                  ? 'bg-brand-soft text-brand'
                  : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
              }`}
            >
              Trang chủ
            </Link>

            {/* Jobs dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === 'jobs'}
                aria-controls="nav-jobs-menu"
                onClick={() => setOpenMenu(openMenu === 'jobs' ? null : 'jobs')}
                className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                  pathname.startsWith('/job')
                    ? 'bg-brand-soft text-brand'
                    : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
                }`}
              >
                Việc làm
                <ChevronDownIcon
                  className={`h-4 w-4 transition-transform duration-200 ${openMenu === 'jobs' ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
              {openMenu === 'jobs' && (
                <div
                  id="nav-jobs-menu"
                  className="absolute left-0 top-full mt-2 w-80 rounded-2xl border border-line bg-surface p-2 shadow-xl animate-slideUp"
                >
                  {jobMenuItems.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="block rounded-xl px-3.5 py-2.5 hover:bg-surface-muted transition-colors"
                    >
                      <div className="text-sm font-semibold text-ink">{item.label}</div>
                      <div className="text-xs text-ink-muted">{item.desc}</div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* CV dropdown (hidden for employer/admin) */}
            {user?.role !== 'employer' && user?.role !== 'admin' && (
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={openMenu === 'cv'}
                  aria-controls="nav-cv-menu"
                  onClick={() => setOpenMenu(openMenu === 'cv' ? null : 'cv')}
                  className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                    pathname.includes('/cv')
                      ? 'bg-brand-soft text-brand'
                      : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
                  }`}
                >
                  Hồ sơ CV
                  <ChevronDownIcon
                    className={`h-4 w-4 transition-transform duration-200 ${openMenu === 'cv' ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {openMenu === 'cv' && (
                  <div
                    id="nav-cv-menu"
                    className="absolute left-0 top-full mt-2 w-72 rounded-2xl border border-line bg-surface p-2 shadow-xl animate-slideUp"
                  >
                    {cvMenuItems.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="block rounded-xl px-3.5 py-2.5 hover:bg-surface-muted transition-colors"
                      >
                        <div className="text-sm font-semibold text-ink">{item.label}</div>
                        <div className="text-xs text-ink-muted">{item.desc}</div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            <Link
              to={ROUTES.ABOUT}
              aria-current={isActive(ROUTES.ABOUT) ? 'page' : undefined}
              className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                isActive(ROUTES.ABOUT)
                  ? 'bg-brand-soft text-brand'
                  : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
              }`}
            >
              Giới thiệu
            </Link>

            <Link
              to={ROUTES.CONTACT}
              aria-current={isActive(ROUTES.CONTACT) ? 'page' : undefined}
              className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                isActive(ROUTES.CONTACT)
                  ? 'bg-brand-soft text-brand'
                  : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
              }`}
            >
              Liên hệ
            </Link>

            {user?.role === 'admin' && (
              <Link
                to={ROUTES.ADMIN}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-100 transition-colors"
              >
                <ShieldCheckIcon className="h-4 w-4" aria-hidden="true" />
                Quản trị
              </Link>
            )}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <>
                <Link
                  to={ROUTES.CREATE_JOB}
                  className="hidden md:inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark transition-colors shadow-xs"
                >
                  <PlusIcon className="h-4 w-4" aria-hidden="true" />
                  Đăng tin
                </Link>

                <Link
                  to={ROUTES.NOTIFY}
                  aria-label={`Thông báo${notiCount > 0 ? `, ${notiCount} chưa đọc` : ''}`}
                  className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors"
                >
                  <BellIcon className="h-5 w-5" aria-hidden="true" />
                  {notiCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[11px] font-bold text-white">
                      {notiCount > 99 ? '99+' : notiCount}
                    </span>
                  )}
                </Link>

                {/* Account dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    aria-expanded={openMenu === 'account'}
                    aria-controls="nav-account-menu"
                    aria-label="Menu tài khoản"
                    onClick={() => setOpenMenu(openMenu === 'account' ? null : 'account')}
                    className="flex items-center gap-2 rounded-xl border border-line bg-surface p-1.5 pr-2.5 hover:bg-surface-muted transition-colors cursor-pointer"
                  >
                    <img
                      src={
                        import.meta.env.VITE_API_URL
                          ? `${import.meta.env.VITE_API_URL}/account/avatar?timestamp=${user?.avatarTimestamp || ''}`
                          : '/default-avatar.png'
                      }
                      onError={(e) => { e.currentTarget.src = '/default-avatar.png' }}
                      alt=""
                      width={32}
                      height={32}
                      className="h-8 w-8 rounded-lg object-cover bg-surface-muted"
                    />
                    <span className="hidden xl:block max-w-28 truncate text-sm font-semibold text-ink">
                      {user?.name || user?.email?.split('@')[0]}
                    </span>
                    <ChevronDownIcon className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                  </button>

                  {openMenu === 'account' && (
                    <div
                      id="nav-account-menu"
                      className="absolute right-0 top-full mt-2 w-72 rounded-2xl border border-line bg-surface p-2 shadow-xl animate-slideUp"
                    >
                      <div className="mb-1.5 border-b border-line px-3 py-2.5">
                        <p className="font-semibold text-sm text-ink truncate">{user?.name || 'Người dùng Jobiverse'}</p>
                        <p className="text-xs text-ink-muted truncate">{user?.email}</p>
                        <span className="mt-1.5 inline-block rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                          {user?.role === 'admin' ? 'Quản trị viên' : user?.role === 'employer' ? 'Nhà tuyển dụng' : 'Ứng viên / Sinh viên'}
                        </span>
                      </div>

                      <ul className="space-y-0.5">
                        {accountMenuItems.map((item) => (
                          <li key={item.to}>
                            <Link
                              to={item.to}
                              className={`block rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                                item.highlight
                                  ? 'bg-amber-50 text-amber-900 font-semibold hover:bg-amber-100'
                                  : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
                              }`}
                            >
                              {item.label}
                            </Link>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-2 border-t border-line pt-2">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
                        >
                          <ArrowRightOnRectangleIcon className="h-4 w-4" aria-hidden="true" />
                          Đăng xuất
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to={ROUTES.LOGIN}
                  className="rounded-xl px-4 py-2.5 text-sm font-semibold text-ink hover:bg-surface-muted transition-colors"
                >
                  Đăng nhập
                </Link>
                <Link
                  to={ROUTES.REGISTER}
                  className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark transition-colors shadow-xs"
                >
                  Đăng ký
                </Link>
              </div>
            )}

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu điều hướng'}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink hover:bg-surface-muted lg:hidden cursor-pointer"
            >
              {mobileOpen ? (
                <XMarkIcon className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Bars3Icon className="h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-line bg-surface px-4 pb-6 pt-4 shadow-lg lg:hidden animate-slideUp max-h-[calc(100dvh-4.5rem)] overflow-y-auto"
        >
          <div className="space-y-1">
            <Link
              to={ROUTES.HOME}
              className={`block rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                isActive(ROUTES.HOME) ? 'bg-brand-soft text-brand' : 'text-ink hover:bg-surface-muted'
              }`}
            >
              Trang chủ
            </Link>
            <Link
              to={ROUTES.JOB_LIST}
              className={`block rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                isActive(ROUTES.JOB_LIST) ? 'bg-brand-soft text-brand' : 'text-ink hover:bg-surface-muted'
              }`}
            >
              Khám phá việc làm
            </Link>
            {user?.role !== 'employer' && user?.role !== 'admin' && (
              <>
                <Link to={ROUTES.CREATE_CV} className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink hover:bg-surface-muted">
                  Tạo CV trực tuyến
                </Link>
                {user && (
                  <Link to={ROUTES.CV_MANAGER} className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink hover:bg-surface-muted">
                    Quản lý CV
                  </Link>
                )}
              </>
            )}
            <Link to={ROUTES.ABOUT} className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink hover:bg-surface-muted">
              Giới thiệu
            </Link>
            <Link to={ROUTES.CONTACT} className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink hover:bg-surface-muted">
              Liên hệ
            </Link>
          </div>

          {user ? (
            <div className="mt-4 border-t border-line pt-4 space-y-1">
              <p className="px-3.5 pb-1 text-xs font-semibold text-ink-subtle">Không gian cá nhân</p>
              {user.role === 'admin' && (
                <Link
                  to={ROUTES.ADMIN}
                  className="block rounded-xl bg-amber-50 px-3.5 py-2.5 text-sm font-semibold text-amber-900"
                >
                  Bảng điều khiển Quản trị viên
                </Link>
              )}
              <Link to={ROUTES.CREATE_JOB} className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-brand">
                + Đăng tin tuyển dụng
              </Link>
              <Link to={ROUTES.SET_INFORMATION} className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-muted hover:bg-surface-muted">
                Thông tin cá nhân
              </Link>
              <Link to={ROUTES.JOB_MANAGER} className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-muted hover:bg-surface-muted">
                Dự án đã đăng
              </Link>
              <Link to={ROUTES.SAVED_JOB} className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-muted hover:bg-surface-muted">
                Việc làm đã lưu
              </Link>
              {user.role === 'student' && (
                <>
                  <Link to={ROUTES.APPLIED_JOB} className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-muted hover:bg-surface-muted">
                    Việc làm đã ứng tuyển
                  </Link>
                  <Link to={ROUTES.JOB_INVITES} className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-muted hover:bg-surface-muted">
                    Lời mời công việc
                  </Link>
                </>
              )}
              <Link to={ROUTES.SECURITY} className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-muted hover:bg-surface-muted">
                Cài đặt bảo mật
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 w-full rounded-xl bg-rose-50 px-3.5 py-2.5 text-left text-sm font-semibold text-rose-700 cursor-pointer"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4">
              <Link
                to={ROUTES.LOGIN}
                className="rounded-xl border border-line bg-surface py-2.5 text-center text-sm font-semibold text-ink"
              >
                Đăng nhập
              </Link>
              <Link
                to={ROUTES.REGISTER}
                className="rounded-xl bg-brand py-2.5 text-center text-sm font-semibold text-white"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}

export default NavBar
