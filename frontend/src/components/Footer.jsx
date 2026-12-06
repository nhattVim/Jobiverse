import React from 'react'
import { Link } from 'react-router-dom'
import Logo2 from '../assets/Logo2.svg'
import { PhoneIcon, EnvelopeIcon, MapPinIcon } from '@heroicons/react/24/outline'
import { ROUTES } from '../routes/routePaths'

const Footer = () => {
  return (
    <footer className="w-full border-t border-line bg-surface pt-12 pb-8 cv-deferred">
      <div className="container-responsive">
        {/* Top horizontal brand + contact strip */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-line">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
            <Link to={ROUTES.HOME} aria-label="Jobiverse Trang chủ" className="inline-block shrink-0">
              <img src={Logo2} alt="Jobiverse" width={144} height={36} loading="lazy" className="h-9 w-auto" />
            </Link>
            <p className="text-sm leading-relaxed text-ink-muted max-w-md sm:border-l sm:border-line sm:pl-6">
              Nền tảng kết nối sinh viên với dự án thực tế và doanh nghiệp tuyển dụng minh bạch.
            </p>
          </div>

          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm text-ink-muted">
            <li className="inline-flex items-center gap-2">
              <MapPinIcon className="h-4 w-4 text-brand shrink-0" aria-hidden="true" />
              <span>170 An Dương Vương, Quy Nhơn</span>
            </li>
            <li className="inline-flex items-center gap-2">
              <PhoneIcon className="h-4 w-4 text-brand shrink-0" aria-hidden="true" />
              <a href="tel:+84123456789" className="hover:text-brand transition-colors">(+84) 123 456 789</a>
            </li>
            <li className="inline-flex items-center gap-2">
              <EnvelopeIcon className="h-4 w-4 text-brand shrink-0" aria-hidden="true" />
              <a href="mailto:support@jobiverse.vn" className="hover:text-brand transition-colors">support@jobiverse.vn</a>
            </li>
          </ul>
        </div>

        {/* Horizontal multi-column navigation grid (2 cols on mobile, 4 cols on sm+) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 py-8">
          <div>
            <h2 className="font-display text-sm font-bold text-ink">Về Jobiverse</h2>
            <ul className="mt-3.5 space-y-2.5 text-sm text-ink-muted">
              <li><Link to={ROUTES.HOME} className="hover:text-brand transition-colors">Trang chủ</Link></li>
              <li><Link to={ROUTES.ABOUT} className="hover:text-brand transition-colors">Giới thiệu</Link></li>
              <li><Link to={ROUTES.CONTACT} className="hover:text-brand transition-colors">Liên hệ hỗ trợ</Link></li>
              <li><Link to={ROUTES.JOB_LIST} className="hover:text-brand transition-colors">Tin tuyển dụng</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-sm font-bold text-ink">Dành cho Ứng viên</h2>
            <ul className="mt-3.5 space-y-2.5 text-sm text-ink-muted">
              <li><Link to={`${ROUTES.JOB_LIST}?workTypes=1`} className="hover:text-brand transition-colors">Việc làm Online</Link></li>
              <li><Link to={`${ROUTES.JOB_LIST}?workTypes=2`} className="hover:text-brand transition-colors">Việc làm Offline</Link></li>
              <li><Link to={ROUTES.CREATE_CV} className="hover:text-brand transition-colors">Tạo CV trực tuyến</Link></li>
              <li><Link to={ROUTES.UPLOAD_CV} className="hover:text-brand transition-colors">Tải CV có sẵn</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-sm font-bold text-ink">Nhà tuyển dụng</h2>
            <ul className="mt-3.5 space-y-2.5 text-sm text-ink-muted">
              <li><Link to={ROUTES.CREATE_JOB} className="hover:text-brand transition-colors">Đăng tin dự án mới</Link></li>
              <li><Link to={ROUTES.JOB_MANAGER} className="hover:text-brand transition-colors">Quản lý tin tuyển dụng</Link></li>
              <li><Link to={ROUTES.REGISTER} className="hover:text-brand transition-colors">Đăng ký doanh nghiệp</Link></li>
              <li><Link to={ROUTES.CONTACT} className="hover:text-brand transition-colors">Hợp tác tuyển dụng</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-sm font-bold text-ink">Lĩnh vực nổi bật</h2>
            <ul className="mt-3.5 space-y-2.5 text-sm text-ink-muted">
              <li><Link to={`${ROUTES.JOB_LIST}?q=Frontend`} className="hover:text-brand transition-colors">Công nghệ & Lập trình</Link></li>
              <li><Link to={`${ROUTES.JOB_LIST}?q=UI`} className="hover:text-brand transition-colors">Thiết kế UI/UX</Link></li>
              <li><Link to={`${ROUTES.JOB_LIST}?q=Marketing`} className="hover:text-brand transition-colors">Marketing & Nội dung</Link></li>
              <li><Link to={`${ROUTES.JOB_LIST}?q=Data`} className="hover:text-brand transition-colors">Dữ liệu & Kinh doanh</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom horizontal legal & copyright strip */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-line pt-6 text-xs text-ink-subtle">
          <p>© {new Date().getFullYear()} Jobiverse. Mọi quyền được bảo lưu.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <Link to={ROUTES.ABOUT} className="hover:text-ink transition-colors">Quy chế hoạt động</Link>
            <Link to={ROUTES.CONTACT} className="hover:text-ink transition-colors">Giải quyết khiếu nại</Link>
            <Link to={ROUTES.SECURITY} className="hover:text-ink transition-colors">Bảo mật tài khoản</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
