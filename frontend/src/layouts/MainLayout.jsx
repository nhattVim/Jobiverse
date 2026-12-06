import { useEffect, useContext } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import NavBar from '../components/NavBar'
import News from '../components/News'
import Footer from '../components/Footer'
import { ServerReadyContext } from '../contexts/ServerReadyContext'
import { ROUTES } from '../routes/routePaths'

const NEWSLETTER_PATHS = new Set([ROUTES.HOME, ROUTES.JOB_LIST, ROUTES.ABOUT, ROUTES.CONTACT])

const MainLayout = () => {
  const { pathname } = useLocation()
  const { offline } = useContext(ServerReadyContext)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const showNewsletter = NEWSLETTER_PATHS.has(pathname)

  return (
    <div className="flex flex-col min-h-dvh bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Chuyển tới nội dung chính
      </a>

      <NavBar />

      {offline && (
        <div
          role="status"
          className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs sm:text-sm font-medium text-amber-900"
        >
          Máy chủ API hiện chưa phản hồi. Giao diện vẫn hoạt động — hãy kiểm tra cấu hình backend khi thao tác dữ liệu.
        </div>
      )}

      <main id="main-content" className="grow">
        <Outlet />
      </main>

      {showNewsletter && <News />}
      <Footer />

      <ToastContainer
        position="top-right"
        autoClose={3000}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="light"
      />
    </div>
  )
}

export default MainLayout
