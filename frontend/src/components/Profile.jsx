import { ArrowLeftIcon } from '@heroicons/react/24/outline'
import React, { useContext, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ROUTES } from '../routes/routePaths'
import { UserContext } from '../contexts/UserContext'

const Profile = ({ children, title, caption }) => {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { user } = useContext(UserContext)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="min-h-screen bg-canvas pb-16">
      <div className="relative bg-gradient-blue-left w-full pt-8 pb-24 px-4 sm:px-6 text-white">
        <div className="container-responsive">
          <div className="flex items-center justify-between mb-10">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-200 hover:text-accent transition-colors cursor-pointer"
            >
              <ArrowLeftIcon className="h-5 w-5" aria-hidden="true" />
              <span>Quay lại</span>
            </button>
            <Link to={ROUTES.HOME} className="font-display text-2xl font-extrabold text-white">
              Jobiverse<span className="text-accent">.</span>
            </Link>
          </div>

          <div className="mx-auto max-w-2xl text-center space-y-3">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">{title}</h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">{caption}</p>
          </div>
        </div>
      </div>

      <div className="container-responsive -mt-14 relative z-10">
        <div className="mx-auto max-w-3xl">
          {user?.profile === true ? (
            <div className="rounded-3xl border border-line bg-surface p-8 sm:p-10 text-center shadow-sm space-y-4">
              <p className="font-display text-xl font-bold text-ink">
                Bạn đã hoàn thiện hồ sơ cá nhân!
              </p>
              <p className="text-sm text-ink-muted">
                Bạn có thể cập nhật lại thông tin bất kỳ lúc nào trong trang quản lý tài khoản.
              </p>
              <Link
                to={ROUTES.SET_INFORMATION}
                className="inline-block rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark transition-colors"
              >
                Xem thông tin cá nhân
              </Link>
            </div>
          ) : (
            children
          )}
        </div>
      </div>
    </div>
  )
}

export default Profile
