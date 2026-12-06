import React from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../routes/routePaths'

const NotFound = () => {
  return (
    <section className="container-responsive flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">
      <span className="rounded-full bg-brand-soft px-4 py-1.5 font-display text-sm font-bold text-brand">
        404
      </span>
      <h1 className="mt-4 font-display text-3xl sm:text-4xl font-bold text-ink">
        Không tìm thấy trang bạn yêu cầu
      </h1>
      <p className="mt-3 max-w-md text-sm sm:text-base text-ink-muted">
        Đường dẫn có thể đã thay đổi hoặc tin tuyển dụng đã bị gỡ bỏ. Quay lại trang chủ hoặc tìm kiếm cơ hội khác.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          to={ROUTES.HOME}
          className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark transition-colors"
        >
          Về trang chủ
        </Link>
        <Link
          to={ROUTES.JOB_LIST}
          className="rounded-xl border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:bg-surface-muted transition-colors"
        >
          Khám phá việc làm
        </Link>
      </div>
    </section>
  )
}

export default NotFound
