import React, { useContext, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Type1 from '../assets/Type1.webp'
import Type1Small from '../assets/Type1-480.webp'
import Type2 from '../assets/Type2.webp'
import Type2Small from '../assets/Type2-480.webp'
import {
  MapPinIcon,
  MagnifyingGlassIcon,
  ArrowUpRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  PauseIcon,
  PlayIcon,
  BriefcaseIcon,
  DocumentTextIcon,
  IdentificationIcon,
  CheckBadgeIcon,
  ShieldCheckIcon,
  AcademicCapIcon,
  BuildingOffice2Icon,
  CheckCircleIcon
} from '@heroicons/react/24/outline'
import JobCard from '../components/JobCard'
import { ROUTES } from '../routes/routePaths'
import apiFetch from '../services/api'
import { UserContext } from '../contexts/UserContext'
import { ApplicationStatusContext } from '../contexts/ApplicationStatusContext'

const HERO_SLIDES = [
  {
    src: '/images/hero-1.webp',
    srcSmall: '/images/hero-1-480.webp',
    alt: 'Nhóm sinh viên và kỹ sư thảo luận dự án công nghệ'
  },
  {
    src: '/images/hero-2.webp',
    srcSmall: '/images/hero-2-480.webp',
    alt: 'Ứng viên làm việc trực tuyến linh hoạt với laptop'
  },
  {
    src: '/images/hero-3.webp',
    srcSmall: '/images/hero-3-480.webp',
    alt: 'Buổi hướng dẫn và cộng tác tại doanh nghiệp'
  }
]

const PROVINCES = ['Hà Nội', 'Hồ Chí Minh', 'Đà Nẵng', 'Bình Định', 'Cần Thơ']

const FAQ_ITEMS = [
  {
    q: 'Sinh viên tạo CV và ứng tuyển trên Jobiverse có mất phí không?',
    a: 'Hoàn toàn miễn phí. Bạn có thể tạo nhiều mẫu CV trực tuyến, tải lên file PDF có sẵn, lưu việc làm yêu thích và ứng tuyển không giới hạn.'
  },
  {
    q: 'Doanh nghiệp làm sao để nhận huy hiệu Xác minh uy tín?',
    a: 'Sau khi hoàn thiện thông tin doanh nghiệp và mã số thuế trong mục Thông tin cá nhân, quản trị viên sẽ kiểm duyệt hồ sơ pháp lý và cấp huy hiệu xác minh trực tiếp trên mọi tin đăng.'
  },
  {
    q: 'Làm thế nào để theo dõi kết quả ứng tuyển và lịch phỏng vấn?',
    a: 'Mọi thay đổi từ nhà tuyển dụng (Đang xem xét, Lịch phỏng vấn kèm thời gian/địa điểm, Trúng tuyển) đều được cập nhật tức thì trong mục Việc làm đã ứng tuyển và hộp Thông báo.'
  },
  {
    q: 'Nhà tuyển dụng có thể chủ động mời sinh viên tham gia dự án không?',
    a: 'Có. Khi xem chi tiết tin tuyển dụng của mình, hệ thống tự động gợi ý các ứng viên phù hợp ngành học và chuyên ngành để doanh nghiệp gửi lời mời phỏng vấn chỉ với một lần bấm.'
  },
  {
    q: 'Tôi cần làm gì khi phát hiện tin tuyển dụng có dấu hiệu lừa đảo?',
    a: 'Tại trang chi tiết của mỗi tin tuyển dụng đều có nút Báo cáo vi phạm. Quản trị viên sẽ tiếp nhận, ẩn tin hoặc khóa tài khoản vi phạm để bảo vệ cộng đồng.'
  }
]

const Home = () => {
  const [projects, setProjects] = useState([])
  const [majors, setMajors] = useState([])
  const [favorites, setFavorites] = useState([])
  const [query, setQuery] = useState('')
  const [province, setProvince] = useState('')
  const [loading, setLoading] = useState(true)
  const [slideIdx, setSlideIdx] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  const featuredTrackRef = useRef(null)
  const { user } = useContext(UserContext)
  const { fetchAppliedStatus } = useContext(ApplicationStatusContext)
  const navigate = useNavigate()

  useEffect(() => {
    let ignore = false
    const loadHomeData = async () => {
      try {
        const favoritesPromise = user ? apiFetch('/favorites', 'GET').catch(() => []) : Promise.resolve([])
        const [projectsData, majorsData, favoritesData] = await Promise.all([
          apiFetch('/projects/latest', 'GET').catch(() => []),
          apiFetch('/majors', 'GET').catch(() => []),
          favoritesPromise
        ])

        if (ignore) return
        setProjects(Array.isArray(projectsData) ? projectsData : [])
        setMajors(Array.isArray(majorsData) ? majorsData : [])
        setFavorites(
          Array.isArray(favoritesData)
            ? favoritesData.filter((f) => f.project?._id).map((f) => f.project._id)
            : []
        )
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    fetchAppliedStatus()
    loadHomeData()
    return () => { ignore = true }
  }, [user, fetchAppliedStatus])

  // Auto-advance hero respecting prefers-reduced-motion and user pause toggle (WCAG 2.2.2)
  useEffect(() => {
    if (isPaused) return
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)
    }, 5500)
    return () => clearInterval(timer)
  }, [isPaused])

  const scrollFeatured = (direction) => {
    const el = featuredTrackRef.current
    if (!el) return
    const offset = Math.max(300, Math.round(el.clientWidth * 0.8))
    el.scrollBy({ left: direction * offset, behavior: 'smooth' })
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    if (province) params.set('province', province)
    navigate(`${ROUTES.JOB_LIST}${params.toString() ? `?${params.toString()}` : ''}`)
  }

  const handleProfileCTA = () => {
    if (!user) return navigate(ROUTES.REGISTER)
    if (user.role === 'admin') return navigate(ROUTES.ADMIN)
    return navigate(ROUTES.SET_INFORMATION)
  }

  return (
    <>
      {/* Hero Section — Immediate LCP paint with local preloaded WebP */}
      <section className="pt-5 pb-12 sm:pt-8 sm:pb-16">
        <div className="container-responsive">
          <div className="grid overflow-hidden rounded-3xl border border-line bg-ink shadow-xl lg:grid-cols-12 lg:min-h-[580px]">
            {/* Editorial Search Panel */}
            <div className="flex flex-col justify-between gap-10 p-7 sm:p-11 lg:col-span-6 lg:p-14 text-white">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-blue-100">
                  <CheckBadgeIcon className="h-4 w-4 text-accent" aria-hidden="true" />
                  Nền tảng dự án & tuyển dụng sinh viên
                </div>
                <h1 className="mt-6 font-display text-3xl sm:text-5xl lg:text-[50px] font-extrabold leading-[1.12] text-white">
                  Kết nối đúng dự án, tuyển dụng minh bạch và nhanh chóng.
                </h1>
                <p className="mt-5 max-w-xl text-sm sm:text-base lg:text-lg leading-relaxed text-slate-300">
                  Khám phá công việc thực tập, dự án bán thời gian từ các doanh nghiệp xác minh — quản lý CV và quy trình phỏng vấn ngay trên một nền tảng.
                </p>
              </div>

              <div className="space-y-4">
                <form
                  onSubmit={handleSearchSubmit}
                  className="flex flex-col sm:flex-row items-stretch gap-2 rounded-2xl bg-white p-2 shadow-lg"
                >
                  <div className="flex items-center gap-2 rounded-xl bg-canvas px-3 py-2.5 sm:w-44 shrink-0">
                    <MapPinIcon className="h-5 w-5 text-brand shrink-0" aria-hidden="true" />
                    <label htmlFor="home-province" className="sr-only">Chọn địa điểm</label>
                    <select
                      id="home-province"
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      className="w-full bg-transparent text-sm font-medium text-ink focus:outline-none cursor-pointer"
                    >
                      <option value="">Toàn quốc</option>
                      {PROVINCES.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-1 items-center gap-2 rounded-xl bg-canvas px-3 py-2.5">
                    <MagnifyingGlassIcon className="h-5 w-5 text-ink-subtle shrink-0" aria-hidden="true" />
                    <label htmlFor="home-search" className="sr-only">Từ khóa việc làm</label>
                    <input
                      id="home-search"
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="React, Marketing, Thực tập..."
                      className="w-full bg-transparent text-sm text-ink placeholder:text-ink-subtle focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white hover:bg-brand-dark transition-colors cursor-pointer shrink-0"
                  >
                    Tìm việc
                  </button>
                </form>

                {/* Quick search shortcuts */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                  <span className="font-medium text-slate-400">Phổ biến:</span>
                  {['Frontend', 'Backend', 'UI/UX', 'Marketing', 'Data'].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => navigate(`${ROUTES.JOB_LIST}?q=${encodeURIComponent(tag)}`)}
                      className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 font-medium text-slate-200 hover:bg-white/15 transition-colors cursor-pointer"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* LCP Hero Visual with accessible Pause/Play control */}
            <div className="relative min-h-[300px] sm:min-h-[420px] lg:col-span-6 lg:min-h-[580px] bg-slate-900 overflow-hidden">
              {HERO_SLIDES.map((slide, idx) => {
                const isActive = idx === slideIdx
                const isFirst = idx === 0
                return (
                  <img
                    key={slide.src}
                    src={slide.src}
                    srcSet={`${slide.srcSmall} 480w, ${slide.src} 960w`}
                    sizes="(max-width: 1024px) 100vw, 52vw"
                    alt={slide.alt}
                    width={960}
                    height={640}
                    fetchPriority={isFirst ? 'high' : 'low'}
                    loading={isFirst ? 'eager' : 'lazy'}
                    decoding={isFirst ? 'sync' : 'async'}
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                      isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                    }`}
                  />
                )
              })}

              <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />

              {/* Accessible carousel controls (>= 28x28px touch targets per WCAG 2.5.8) */}
              <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between gap-3">
                <div className="flex items-center gap-1" role="tablist" aria-label="Chọn ảnh giới thiệu">
                  {HERO_SLIDES.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      role="tab"
                      aria-selected={slideIdx === idx}
                      aria-label={`Ảnh ${idx + 1}`}
                      onClick={() => setSlideIdx(idx)}
                      className="flex h-7 min-w-7 items-center justify-center rounded-full px-1 cursor-pointer"
                    >
                      <span
                        className={`block h-2 rounded-full transition-all ${
                          slideIdx === idx ? 'w-7 bg-accent' : 'w-2.5 bg-white/60 hover:bg-white'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  aria-label={isPaused ? 'Tiếp tục trình chiếu ảnh' : 'Tạm dừng trình chiếu ảnh'}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/75 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-xs hover:bg-slate-950 cursor-pointer"
                >
                  {isPaused ? (
                    <>
                      <PlayIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      Phát
                    </>
                  ) : (
                    <>
                      <PauseIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      Tạm dừng
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured & Latest Jobs — Horizontal Scrollable Card Row */}
      <section className="border-y border-line bg-surface py-14 sm:py-20 cv-deferred">
        <div className="container-responsive">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
                Việc làm & dự án nổi bật
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Các vị trí mới nhất đang mở tuyển.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {projects.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => scrollFeatured(-1)}
                    aria-label="Cuộn sang trái việc làm nổi bật"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-canvas text-ink hover:border-brand hover:text-brand transition-colors cursor-pointer"
                  >
                    <ChevronLeftIcon className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollFeatured(1)}
                    aria-label="Cuộn sang phải việc làm nổi bật"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-canvas text-ink hover:border-brand hover:text-brand transition-colors cursor-pointer"
                  >
                    <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
              <Link
                to={ROUTES.JOB_LIST}
                className="rounded-xl bg-brand-soft px-4 py-2.5 text-sm font-semibold text-brand hover:bg-blue-100 transition-colors"
              >
                Xem toàn bộ
              </Link>
            </div>
          </div>

          {loading ? (
            <div className="flex gap-5 overflow-hidden pt-2 pb-4 min-h-[364px]">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="min-h-[340px] w-[270px] sm:w-[285px] lg:w-[295px] shrink-0 rounded-2xl border border-line bg-canvas p-6 animate-pulse flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between">
                      <div className="h-13 w-13 rounded-xl bg-slate-200" />
                      <div className="h-9 w-9 rounded-xl bg-slate-200" />
                    </div>
                    <div className="mt-5 h-5 w-16 rounded bg-slate-200" />
                    <div className="mt-3 h-5 w-4/5 rounded bg-slate-200" />
                    <div className="mt-2 h-4 w-3/5 rounded bg-slate-200" />
                  </div>
                  <div className="space-y-3 pt-4 border-t border-line">
                    <div className="h-4 w-1/2 rounded bg-slate-200" />
                    <div className="h-10 w-full rounded-xl bg-slate-200" />
                  </div>
                </div>
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-canvas px-6 py-10 text-center">
              <BriefcaseIcon className="mx-auto h-10 w-10 text-ink-subtle" aria-hidden="true" />
              <p className="mt-3 font-display text-lg font-bold text-ink">
                Chưa có tin tuyển dụng nào được tải
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                Hãy khám phá danh sách việc làm hoặc đăng tin dự án mới cho sinh viên.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link
                  to={ROUTES.JOB_LIST}
                  className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
                >
                  Mở danh sách việc làm
                </Link>
                <Link
                  to={ROUTES.CREATE_JOB}
                  className="rounded-xl border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:bg-surface-muted"
                >
                  Đăng tin tuyển dụng
                </Link>
              </div>
            </div>
          ) : (
            <div
              ref={featuredTrackRef}
              className="flex gap-5 overflow-x-auto pt-2 pb-4 scroll-smooth snap-x snap-mandatory scrollbar-custom"
            >
              {projects.map((item) => (
                <JobCard
                  key={item._id}
                  job={item}
                  isFavoritedInitially={favorites.includes(item._id)}
                  className="w-[270px] sm:w-[285px] lg:w-[295px] shrink-0 snap-start"
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Work Type Discovery */}
      <section className="py-14 sm:py-20 reveal-on-scroll cv-deferred">
        <div className="container-responsive">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
                Khám phá theo hình thức làm việc
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-ink-muted">
                Lựa chọn môi trường linh hoạt từ xa hoặc trải nghiệm thực tế tại văn phòng.
              </p>
            </div>
            <Link
              to={ROUTES.JOB_LIST}
              className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:border-brand hover:text-brand transition-colors"
            >
              Xem tất cả việc làm
              <ArrowUpRightIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Link
              to={`${ROUTES.JOB_LIST}?workTypes=1`}
              className="group relative flex min-h-[220px] sm:min-h-[260px] items-end overflow-hidden rounded-3xl bg-slate-900 p-6 sm:p-8 shadow-sm"
            >
              <img
                src={Type1}
                srcSet={`${Type1Small} 480w, ${Type1} 800w`}
                sizes="(max-width: 768px) 100vw, 50vw"
                alt="Làm việc trực tuyến Online"
                width={800}
                height={533}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
              <div className="relative z-10 flex w-full items-end justify-between gap-4">
                <div>
                  <span className="inline-block rounded-lg bg-accent px-2.5 py-1 text-xs font-bold text-slate-950">
                    Linh hoạt thời gian
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-bold text-white">Việc làm Online</h3>
                  <p className="mt-1 text-sm text-slate-200">
                    Dự án từ xa, cộng tác bán thời gian phù hợp lịch học sinh viên.
                  </p>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-ink transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRightIcon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
            </Link>

            <Link
              to={`${ROUTES.JOB_LIST}?workTypes=2`}
              className="group relative flex min-h-[220px] sm:min-h-[260px] items-end overflow-hidden rounded-3xl bg-slate-900 p-6 sm:p-8 shadow-sm"
            >
              <img
                src={Type2}
                srcSet={`${Type2Small} 480w, ${Type2} 800w`}
                sizes="(max-width: 768px) 100vw, 50vw"
                alt="Làm việc tại văn phòng Offline"
                width={800}
                height={533}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
              <div className="relative z-10 flex w-full items-end justify-between gap-4">
                <div>
                  <span className="inline-block rounded-lg bg-brand px-2.5 py-1 text-xs font-bold text-white">
                    Thực chiến doanh nghiệp
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-bold text-white">Việc làm Offline</h3>
                  <p className="mt-1 text-sm text-slate-200">
                    Thực tập và làm việc trực tiếp cùng đội ngũ chuyên môn tại công ty.
                  </p>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-ink transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRightIcon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Popular Majors Discovery */}
      {majors.length > 0 && (
        <section className="border-y border-line bg-surface py-14 sm:py-20 reveal-on-scroll cv-deferred">
          <div className="container-responsive">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
                  Tìm việc theo ngành học
                </h2>
                <p className="mt-1.5 text-sm sm:text-base text-ink-muted">
                  Chọn nhanh chuyên ngành của bạn để lọc đúng các dự án và vị trí thực tập liên quan.
                </p>
              </div>
              <Link
                to={ROUTES.JOB_LIST}
                className="inline-flex items-center gap-1.5 self-start sm:self-auto text-sm font-bold text-brand hover:text-brand-dark"
              >
                Khám phá tất cả ngành
                <ArrowUpRightIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {majors.slice(0, 8).map((major) => (
                <Link
                  key={major._id}
                  to={`${ROUTES.JOB_LIST}?majors=${major._id}`}
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-canvas p-4 sm:p-5 transition-all hover:border-brand hover:bg-brand-soft/60 hover:-translate-y-0.5"
                >
                  <div className="min-w-0">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-surface text-brand border border-line group-hover:border-brand/30">
                      <AcademicCapIcon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="mt-3 font-display text-sm sm:text-base font-bold text-ink line-clamp-2 group-hover:text-brand transition-colors">
                      {major.name}
                    </p>
                  </div>
                  <ArrowUpRightIcon className="h-4 w-4 shrink-0 text-ink-subtle group-hover:text-brand transition-colors" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Action Hub (Student & Employer Tools) */}
      <section className="py-14 sm:py-20 reveal-on-scroll cv-deferred">
        <div className="container-responsive">
          <div className="mb-8 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              Bứt phá sự nghiệp cùng Jobiverse
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-ink-muted">
              Bộ công cụ đồng bộ giúp sinh viên nổi bật hơn và doanh nghiệp tuyển đúng người nhanh hơn.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-7 shadow-xs">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <IdentificationIcon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-ink">Hồ sơ năng lực số</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  Trình bày học vấn, chuyên ngành, kỹ năng và dự án thực tế để hệ thống tự động đề xuất công việc phù hợp.
                </p>
              </div>
              <button
                type="button"
                onClick={handleProfileCTA}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:text-brand-dark cursor-pointer"
              >
                {user ? 'Cập nhật hồ sơ' : 'Tạo hồ sơ ngay'}
                <ArrowUpRightIcon className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-7 shadow-xs">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                  <DocumentTextIcon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-ink">Trình tạo CV trực tuyến</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  Thiết kế CV chuẩn bố cục tuyển dụng, xuất PDF sắc nét hoặc tải lên tệp CV có sẵn để ứng tuyển một chạm.
                </p>
              </div>
              <Link
                to={user?.role === 'employer' ? ROUTES.JOB_MANAGER : ROUTES.CREATE_CV}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:text-brand-dark"
              >
                {user?.role === 'employer' ? 'Quản lý tin tuyển dụng' : 'Tạo CV miễn phí'}
                <ArrowUpRightIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-7 shadow-xs">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <ShieldCheckIcon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-ink">Kiểm duyệt & Xác minh</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  Doanh nghiệp được xác minh mã số thuế, tin tuyển dụng có cơ chế báo cáo và xử lý vi phạm minh bạch.
                </p>
              </div>
              <Link
                to={user?.role === 'admin' ? ROUTES.ADMIN : ROUTES.ABOUT}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:text-brand-dark"
              >
                {user?.role === 'admin' ? 'Mở bảng quản trị' : 'Tìm hiểu quy trình'}
                <ArrowUpRightIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Dual Role Showcase: Students vs Employers */}
      <section className="pb-14 sm:pb-20 reveal-on-scroll cv-deferred">
        <div className="container-responsive">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="flex flex-col justify-between rounded-3xl border border-line bg-surface p-7 sm:p-10 shadow-xs">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3.5 py-1 text-xs font-bold text-brand">
                  <AcademicCapIcon className="h-4 w-4" aria-hidden="true" />
                  Dành cho Sinh viên & Ứng viên
                </span>
                <h2 className="mt-4 font-display text-2xl sm:text-3xl font-bold text-ink">
                  Tích lũy kinh nghiệm thực chiến ngay từ giảng đường
                </h2>
                <ul className="mt-5 space-y-3 text-sm text-ink-muted">
                  {[
                    'Tạo CV trực tuyến hoặc tải lên file PDF, đặt CV mặc định để nộp nhanh trong 10 giây.',
                    'Theo dõi minh bạch từng vòng: Đã nộp → Đang xem xét → Lịch phỏng vấn → Trúng tuyển.',
                    'Nhận lời mời tham gia dự án trực tiếp từ doanh nghiệp phù hợp với chuyên ngành.'
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircleIcon className="h-5 w-5 shrink-0 text-brand mt-0.5" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to={ROUTES.JOB_LIST}
                  className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark transition-colors"
                >
                  Tìm việc ngay
                </Link>
                <Link
                  to={ROUTES.CREATE_CV}
                  className="rounded-xl border border-line bg-canvas px-5 py-2.5 text-sm font-semibold text-ink hover:bg-surface-muted transition-colors"
                >
                  Tạo CV trực tuyến
                </Link>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-slate-800 bg-ink p-7 sm:p-10 text-white shadow-sm">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-amber-300">
                  <BuildingOffice2Icon className="h-4 w-4" aria-hidden="true" />
                  Dành cho Doanh nghiệp & Nhà tuyển dụng
                </span>
                <h2 className="mt-4 font-display text-2xl sm:text-3xl font-bold text-white">
                  Tiếp cận nhân sự trẻ đúng chuyên môn, quản lý tập trung
                </h2>
                <ul className="mt-5 space-y-3 text-sm text-slate-300">
                  {[
                    'Đăng tin dự án chi tiết, lọc ứng viên theo ngành học, GPA và kinh nghiệm thực tế.',
                    'Xem CV trực tiếp ngay trong hệ thống, đặt lịch phỏng vấn kèm ghi chú và địa điểm.',
                    'Nhận huy hiệu Doanh nghiệp xác minh để gia tăng độ tin cậy và tỷ lệ ứng tuyển.'
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircleIcon className="h-5 w-5 shrink-0 text-accent mt-0.5" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to={user?.role === 'employer' ? ROUTES.CREATE_JOB : ROUTES.REGISTER}
                  className="rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 transition-colors"
                >
                  {user?.role === 'employer' ? 'Đăng tin tuyển dụng' : 'Đăng ký doanh nghiệp'}
                </Link>
                <Link
                  to={ROUTES.CONTACT}
                  className="rounded-xl border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/15 transition-colors"
                >
                  Liên hệ tư vấn
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Genuine 3-step recruitment sequence */}
      <section className="pb-14 sm:pb-20 reveal-on-scroll cv-deferred">
        <div className="container-responsive">
          <div className="rounded-3xl border border-line bg-surface p-6 sm:p-10 lg:p-12 shadow-xs">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-line">
              <div className="max-w-2xl">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
                  Quy trình kết nối 3 bước đơn giản
                </h2>
                <p className="mt-2 text-sm sm:text-base text-ink-muted">
                  Từ lúc tạo hồ sơ cho đến khi nhận lịch phỏng vấn và chính thức tham gia dự án.
                </p>
              </div>
              <Link
                to={ROUTES.CONTACT}
                className="inline-flex items-center gap-1.5 self-start lg:self-auto rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
              >
                Cần tư vấn? Liên hệ ngay
                <ArrowUpRightIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <ol className="mt-8 grid gap-8 md:grid-cols-3">
              <li className="space-y-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft font-display text-base font-extrabold text-brand">
                  01
                </span>
                <h3 className="font-display text-lg font-bold text-ink">Tạo hồ sơ & CV chuẩn</h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  Đăng ký tài khoản ứng viên hoặc doanh nghiệp, điền chuyên ngành, kỹ năng và thiết lập CV mặc định.
                </p>
              </li>

              <li className="space-y-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand font-display text-base font-extrabold text-white">
                  02
                </span>
                <h3 className="font-display text-lg font-bold text-ink">Ứng tuyển hoặc gửi lời mời</h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  Ứng viên nộp hồ sơ kèm thư giới thiệu; nhà tuyển dụng chủ động mời các sinh viên được hệ thống gợi ý.
                </p>
              </li>

              <li className="space-y-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent font-display text-base font-extrabold text-slate-950">
                  03
                </span>
                <h3 className="font-display text-lg font-bold text-ink">Phỏng vấn & nhận việc</h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  Theo dõi trạng thái hồ sơ minh bạch, nhận lịch phỏng vấn trực tiếp và bắt đầu cộng tác dự án.
                </p>
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* FAQ Section — Native HTML details/summary (zero JS overhead, full keyboard a11y) */}
      <section className="pb-12 sm:pb-16 reveal-on-scroll cv-deferred">
        <div className="container-responsive">
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
                Câu hỏi thường gặp
              </h2>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-ink-muted">
                Giải đáp nhanh các thắc mắc phổ biến của sinh viên và nhà tuyển dụng khi sử dụng Jobiverse.
              </p>
              <Link
                to={ROUTES.CONTACT}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:text-brand-dark"
              >
                Gửi câu hỏi cho đội ngũ hỗ trợ
                <ArrowUpRightIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-8 space-y-3">
              {FAQ_ITEMS.map((item) => (
                <details
                  key={item.q}
                  className="group rounded-2xl border border-line bg-surface p-5 shadow-xs open:border-brand/40 transition-colors"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-sm sm:text-base font-bold text-ink">
                    <span>{item.q}</span>
                    <ChevronDownIcon
                      className="h-5 w-5 shrink-0 text-ink-subtle transition-transform duration-200 group-open:rotate-180 group-open:text-brand"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="mt-3 border-t border-line pt-3 text-sm leading-relaxed text-ink-muted">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default Home
