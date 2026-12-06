import React from 'react'
import { Link } from 'react-router-dom'
import {
  CpuChipIcon,
  UsersIcon,
  ShieldCheckIcon,
  SparklesIcon,
  ArrowUpRightIcon
} from '@heroicons/react/24/outline'
import { ROUTES } from '../routes/routePaths'

const CORE_VALUES = [
  {
    icon: CpuChipIcon,
    title: 'Công nghệ gợi ý thông minh',
    desc: 'Ghép nối tự động sinh viên và dự án dựa trên ngành học, chuyên ngành và năng lực thực tế.'
  },
  {
    icon: ShieldCheckIcon,
    title: 'Minh bạch & xác minh',
    desc: 'Mọi doanh nghiệp được xác minh thông tin và tin tuyển dụng chịu sự kiểm duyệt rõ ràng.'
  },
  {
    icon: UsersIcon,
    title: 'Trải nghiệm đồng bộ',
    desc: 'Quản lý CV, nộp hồ sơ, đặt lịch phỏng vấn và theo dõi kết quả ngay trên cùng một nền tảng.'
  },
  {
    icon: SparklesIcon,
    title: 'Đồng hành phát triển',
    desc: 'Lắng nghe phản hồi từ sinh viên và nhà tuyển dụng để liên tục tối ưu nghiệp vụ thực tế.'
  }
]

const AboutPage = () => {
  return (
    <div className="bg-canvas">
      {/* Hero */}
      <section className="pt-6 pb-10">
        <div className="container-responsive">
          <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-14 sm:px-12 sm:py-20 text-white shadow-xl">
            <img
              src="/images/hero-1.webp"
              alt=""
              width={960}
              height={640}
              fetchPriority="high"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover opacity-25"
            />
            <div className="relative z-10 max-w-3xl">
              <span className="inline-block rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-xs font-semibold text-blue-100">
                Về Jobiverse
              </span>
              <h1 className="mt-4 font-display text-3xl sm:text-5xl font-extrabold leading-tight">
                Cầu nối thế hệ sinh viên trẻ với dự án thực chiến từ doanh nghiệp
              </h1>
              <p className="mt-4 text-base sm:text-lg leading-relaxed text-slate-300">
                Jobiverse giúp rút ngắn khoảng cách giữa giảng đường và thị trường lao động bằng quy trình tuyển dụng minh bạch, nhanh gọn và có hệ thống kiểm duyệt chặt chẽ.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to={ROUTES.JOB_LIST}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400 transition-colors"
                >
                  Khám phá việc làm
                  <ArrowUpRightIcon className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to={ROUTES.CONTACT}
                  className="rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
                >
                  Liên hệ hợp tác
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Story & Vision */}
      <section className="py-10 sm:py-14">
        <div className="container-responsive space-y-10">
          <div className="grid gap-8 rounded-3xl border border-line bg-surface p-6 sm:p-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 space-y-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">Chúng tôi là ai?</h2>
              <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                Jobiverse là nền tảng công nghệ tuyển dụng hướng tới sinh viên, người mới ra trường và các doanh nghiệp cần nhân sự trẻ năng động cho dự án ngắn hạn, thực tập hoặc toàn thời gian.
              </p>
              <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                Từ trình tạo CV trực tuyến, hệ thống gợi ý ứng viên theo chuyên ngành đến quy trình duyệt hồ sơ & hẹn lịch phỏng vấn, mọi khâu đều được thiết kế tinh gọn và thân thiện trên cả điện thoại lẫn máy tính.
              </p>
            </div>
            <div className="lg:col-span-6">
              <img
                src="/images/hero-3.webp"
                alt="Đội ngũ Jobiverse hợp tác cùng doanh nghiệp"
                width={960}
                height={640}
                loading="lazy"
                className="aspect-[3/2] w-full rounded-2xl object-cover"
              />
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-line bg-surface p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white font-display font-bold text-sm">
                01
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-ink">Sứ mệnh</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Cung cấp nền tảng tuyển dụng hiệu quả, minh bạch và đáng tin cậy để hỗ trợ ứng viên lẫn doanh nghiệp phát triển bền vững.
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white font-display font-bold text-sm">
                02
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-ink">Tầm nhìn</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Trở thành nền tảng kết nối dự án và tuyển dụng sinh viên hàng đầu tại Việt Nam và khu vực Đông Nam Á.
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white font-display font-bold text-sm">
                03
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-ink">Mục tiêu chiến lược</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Xây dựng hệ sinh thái nghề nghiệp kết nối hàng triệu sinh viên với hơn 10.000 doanh nghiệp uy tín đã được xác minh.
              </p>
            </div>
          </div>

          {/* Core values */}
          <div className="rounded-3xl border border-line bg-surface p-6 sm:p-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink text-center">
              Giá trị cốt lõi
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {CORE_VALUES.map((item) => {
                const Icon = item.icon
                return (
                  <div key={item.title} className="rounded-2xl bg-canvas p-5 border border-line">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-display text-base font-bold text-ink">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{item.desc}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default AboutPage
