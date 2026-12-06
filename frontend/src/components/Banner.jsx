import { MagnifyingGlassIcon, MapPinIcon } from '@heroicons/react/24/outline'
import React from 'react'

const PROVINCES = [
  'Hà Nội',
  'Hồ Chí Minh',
  'Đà Nẵng',
  'Bình Định',
  'Cần Thơ',
  'Hải Phòng',
  'Bình Dương',
  'Đồng Nai'
]

const Banner = ({ searchQuery = '', setSearchQuery, province = '', setProvince, onClick }) => {
  const handleSubmit = (e) => {
    e.preventDefault()
    onClick?.()
  }

  return (
    <section className="w-full pt-6 pb-2">
      <div className="container-responsive">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-blue-right px-5 py-8 sm:px-10 sm:py-11 shadow-lg">
          <div className="relative z-10 mx-auto max-w-4xl text-center">
            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight">
              Tìm việc làm & dự án phù hợp trên toàn quốc
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-blue-100">
              Lọc nhanh theo địa điểm, ngành học, kinh nghiệm và hình thức làm việc.
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-6 flex flex-col md:flex-row items-stretch gap-2 rounded-2xl bg-surface p-2 shadow-xl"
            >
              <div className="flex items-center gap-2 rounded-xl bg-canvas px-3.5 py-2.5 md:w-52 shrink-0">
                <MapPinIcon className="h-5 w-5 text-brand shrink-0" aria-hidden="true" />
                <label htmlFor="banner-province" className="sr-only">Địa điểm</label>
                <select
                  id="banner-province"
                  value={province}
                  onChange={(e) => setProvince?.(e.target.value)}
                  className="w-full bg-transparent text-sm font-medium text-ink focus:outline-none cursor-pointer"
                >
                  <option value="">Tất cả địa điểm</option>
                  {PROVINCES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-1 items-center gap-2.5 rounded-xl bg-canvas px-3.5 py-2.5">
                <MagnifyingGlassIcon className="h-5 w-5 text-ink-subtle shrink-0" aria-hidden="true" />
                <label htmlFor="banner-search" className="sr-only">Từ khóa tìm kiếm</label>
                <input
                  id="banner-search"
                  type="search"
                  placeholder="Tìm theo vị trí, kỹ năng, tên doanh nghiệp..."
                  className="w-full bg-transparent text-sm text-ink placeholder:text-ink-subtle focus:outline-none"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery?.(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white hover:bg-brand-dark transition-colors cursor-pointer shrink-0"
              >
                Tìm kiếm
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Banner
