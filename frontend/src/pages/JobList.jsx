import React, { useState, useEffect, useContext, useRef, useCallback } from 'react'
import Banner from '../components/Banner'
import {
  FunnelIcon,
  XMarkIcon,
  AdjustmentsHorizontalIcon,
  BriefcaseIcon
} from '@heroicons/react/24/outline'
import JobListItem from '../components/JobListItem'
import apiFetch from '../services/api'
import { ApplicationStatusContext } from '../contexts/ApplicationStatusContext'
import { useSearchParams } from 'react-router-dom'

const EXP_ITEMS = [
  { id: 0, name: 'Không yêu cầu' },
  { id: 1, name: '1 năm' },
  { id: 2, name: '2 năm' },
  { id: 3, name: '3 năm' },
  { id: 4, name: '4 năm' },
  { id: 5, name: '5 năm' },
  { id: 6, name: 'Trên 5 năm' }
]

const WORK_TYPES = [
  { id: 1, key: 'online', name: 'Online' },
  { id: 2, key: 'offline', name: 'Offline' }
]

const SALARY_RANGES = [
  { id: 'all', label: 'Tất cả mức lương', min: '', max: '' },
  { id: 'under5', label: 'Dưới 5 triệu', min: '', max: '5000000' },
  { id: '5to10', label: '5 – 10 triệu', min: '5000000', max: '10000000' },
  { id: '10to20', label: '10 – 20 triệu', min: '10000000', max: '20000000' },
  { id: 'over20', label: 'Trên 20 triệu', min: '20000000', max: '' }
]

const PAGE_LIMIT = 10

const JobList = () => {
  const [searchParams] = useSearchParams()
  const { fetchAppliedStatus } = useContext(ApplicationStatusContext)

  const [jobs, setJobs] = useState([])
  const [totalJobs, setTotalJobs] = useState(0)
  const [majors, setMajors] = useState([])
  const [specs, setSpecs] = useState([])

  // Filters
  const [selectedMajors, setSelectedMajors] = useState(
    searchParams.get('majors') ? searchParams.get('majors').split(',').filter(Boolean) : []
  )
  const [selectedSpecs, setSelectedSpecs] = useState([])
  const [selectedExps, setSelectedExps] = useState([])
  const [salaryRange, setSalaryRange] = useState('all')
  const [sortOption, setSortOption] = useState('default')
  const [searchBy, setSearchBy] = useState('both')
  const [province, setProvince] = useState(searchParams.get('province') || '')
  const [searchInput, setSearchInput] = useState(searchParams.get('q') || '')
  const [debouncedQuery, setDebouncedQuery] = useState(searchParams.get('q') || '')
  const [selectedTypes, setSelectedTypes] = useState(
    searchParams.get('workTypes')
      ? searchParams.get('workTypes').split(',').map((id) => parseInt(id, 10)).filter(Boolean)
      : []
  )

  // UI states
  const [showAllMajors, setShowAllMajors] = useState(false)
  const [showAllSpecs, setShowAllSpecs] = useState(false)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasNextPage, setHasNextPage] = useState(true)
  const [isFetchingMore, setIsFetchingMore] = useState(false)

  const observer = useRef(null)
  const mobileFilterDialog = useRef(null)

  // Debounce search input (350ms) so typing never causes INP jank or request storms
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(searchInput.trim()), 350)
    return () => clearTimeout(t)
  }, [searchInput])

  useEffect(() => {
    let ignore = false
    Promise.all([
      apiFetch('/majors').catch(() => []),
      apiFetch('/specs').catch(() => [])
    ]).then(([majorsData, specsData]) => {
      if (ignore) return
      setMajors(Array.isArray(majorsData) ? majorsData : [])
      setSpecs(Array.isArray(specsData) ? specsData : [])
    })
    fetchAppliedStatus()
    return () => { ignore = true }
  }, [fetchAppliedStatus])

  // Reset pagination when any filter changes
  useEffect(() => {
    setPage(1)
    setHasNextPage(true)
  }, [selectedMajors, selectedSpecs, selectedExps, selectedTypes, salaryRange, sortOption, searchBy, province, debouncedQuery])

  const buildQuery = useCallback(() => {
    const params = new URLSearchParams()
    if (selectedMajors.length) params.set('major', selectedMajors.join(','))
    if (selectedSpecs.length) params.set('spec', selectedSpecs.join(','))
    if (selectedExps.length) params.set('expRequired', selectedExps.join(','))
    if (debouncedQuery) params.set('search', debouncedQuery)
    if (searchBy !== 'both') params.set('searchBy', searchBy)
    if (province) params.set('province', province)
    if (selectedTypes.length) {
      const keys = selectedTypes
        .map((id) => WORK_TYPES.find((t) => t.id === id)?.key)
        .filter(Boolean)
      if (keys.length) params.set('workTypes', keys.join(','))
    }
    const rangeObj = SALARY_RANGES.find((r) => r.id === salaryRange)
    if (rangeObj?.min) params.set('minSalary', rangeObj.min)
    if (rangeObj?.max) params.set('maxSalary', rangeObj.max)
    if (sortOption !== 'default') params.set('sortBy', sortOption)
    params.set('page', String(page))
    params.set('limit', String(PAGE_LIMIT))
    return params.toString()
  }, [selectedMajors, selectedSpecs, selectedExps, debouncedQuery, searchBy, province, selectedTypes, salaryRange, sortOption, page])

  useEffect(() => {
    let ignore = false
    const fetchJobs = async () => {
      if (page === 1) setLoading(true)
      else setIsFetchingMore(true)

      try {
        const res = await apiFetch(`/projects?${buildQuery()}`)
        const data = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []
        const pagination = res?.pagination || {}
        if (!ignore) {
          setJobs((prev) => (page === 1 ? data : [...prev, ...data]))
          setTotalJobs(pagination.total ?? data.length)
          setHasNextPage(
            pagination.hasNextPage !== undefined ? pagination.hasNextPage : data.length === PAGE_LIMIT
          )
        }
      } catch {
        if (!ignore) {
          if (page === 1) setJobs([])
          setHasNextPage(false)
        }
      } finally {
        if (!ignore) {
          setLoading(false)
          setIsFetchingMore(false)
        }
      }
    }

    fetchJobs()
    return () => { ignore = true }
  }, [page, buildQuery])

  const lastJobRef = useCallback(
    (node) => {
      if (loading || isFetchingMore || !hasNextPage) return
      if (observer.current) observer.current.disconnect()
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) setPage((prev) => prev + 1)
      })
      if (node) observer.current.observe(node)
    },
    [loading, isFetchingMore, hasNextPage]
  )

  const toggleItem = (val, list, setter) => {
    setter(list.includes(val) ? list.filter((i) => i !== val) : [...list, val])
  }

  const clearAllFilters = () => {
    setSelectedMajors([])
    setSelectedSpecs([])
    setSelectedExps([])
    setSelectedTypes([])
    setSalaryRange('all')
    setProvince('')
    setSearchInput('')
    setDebouncedQuery('')
    setSearchBy('both')
    setSortOption('default')
  }

  const activeFilterCount =
    selectedMajors.length +
    selectedSpecs.length +
    selectedExps.length +
    selectedTypes.length +
    (salaryRange !== 'all' ? 1 : 0) +
    (province ? 1 : 0)

  const renderFilterGroups = () => (
    <div className="space-y-6">
      {/* Work Type */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-ink-subtle mb-2.5">
          Hình thức làm việc
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {WORK_TYPES.map((t) => (
            <label
              key={t.id}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium cursor-pointer transition-colors ${
                selectedTypes.includes(t.id)
                  ? 'border-brand bg-brand-soft text-brand'
                  : 'border-line bg-canvas text-ink-muted hover:border-brand/40'
              }`}
            >
              <input
                type="checkbox"
                checked={selectedTypes.includes(t.id)}
                onChange={() => toggleItem(t.id, selectedTypes, setSelectedTypes)}
                className="h-4 w-4 accent-brand"
              />
              <span>{t.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Salary */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-ink-subtle mb-2.5">
          Mức thu nhập
        </h3>
        <div className="space-y-1.5">
          {SALARY_RANGES.map((r) => (
            <label key={r.id} className="flex items-center gap-2.5 py-1 text-sm text-ink-muted cursor-pointer hover:text-ink">
              <input
                type="radio"
                name="salary-range"
                checked={salaryRange === r.id}
                onChange={() => setSalaryRange(r.id)}
                className="h-4 w-4 accent-brand"
              />
              <span>{r.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Majors */}
      {majors.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-ink-subtle mb-2.5">
            Ngành học
          </h3>
          <div className="space-y-1.5">
            {(showAllMajors ? majors : majors.slice(0, 5)).map((item) => (
              <label key={item._id} className="flex items-center gap-2.5 py-0.5 text-sm text-ink-muted cursor-pointer hover:text-ink">
                <input
                  type="checkbox"
                  checked={selectedMajors.includes(item._id)}
                  onChange={() => toggleItem(item._id, selectedMajors, setSelectedMajors)}
                  className="h-4 w-4 accent-brand shrink-0"
                />
                <span className="truncate">{item.name}</span>
              </label>
            ))}
            {majors.length > 5 && (
              <button
                type="button"
                onClick={() => setShowAllMajors((v) => !v)}
                className="mt-1 text-xs font-semibold text-brand hover:underline cursor-pointer"
              >
                {showAllMajors ? 'Thu gọn' : `Xem thêm (${majors.length - 5})`}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Specializations */}
      {specs.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-ink-subtle mb-2.5">
            Chuyên ngành
          </h3>
          <div className="space-y-1.5">
            {(showAllSpecs ? specs : specs.slice(0, 5)).map((item) => (
              <label key={item._id} className="flex items-center gap-2.5 py-0.5 text-sm text-ink-muted cursor-pointer hover:text-ink">
                <input
                  type="checkbox"
                  checked={selectedSpecs.includes(item._id)}
                  onChange={() => toggleItem(item._id, selectedSpecs, setSelectedSpecs)}
                  className="h-4 w-4 accent-brand shrink-0"
                />
                <span className="truncate">{item.name}</span>
              </label>
            ))}
            {specs.length > 5 && (
              <button
                type="button"
                onClick={() => setShowAllSpecs((v) => !v)}
                className="mt-1 text-xs font-semibold text-brand hover:underline cursor-pointer"
              >
                {showAllSpecs ? 'Thu gọn' : `Xem thêm (${specs.length - 5})`}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Experience */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-ink-subtle mb-2.5">
          Kinh nghiệm yêu cầu
        </h3>
        <div className="grid grid-cols-2 gap-1.5">
          {EXP_ITEMS.map((item) => (
            <label key={item.id} className="flex items-center gap-2 py-0.5 text-sm text-ink-muted cursor-pointer hover:text-ink">
              <input
                type="checkbox"
                checked={selectedExps.includes(item.id)}
                onChange={() => toggleItem(item.id, selectedExps, setSelectedExps)}
                className="h-4 w-4 accent-brand"
              />
              <span>{item.name}</span>
            </label>
          ))}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="w-full rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
        >
          Xoá tất cả bộ lọc ({activeFilterCount})
        </button>
      )}
    </div>
  )

  return (
    <>
      <Banner
        searchQuery={searchInput}
        setSearchQuery={setSearchInput}
        province={province}
        setProvince={setProvince}
        onClick={() => setDebouncedQuery(searchInput.trim())}
      />

      <section className="py-8 sm:py-12">
        <div className="container-responsive">
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            {/* Desktop Sidebar Filter */}
            <aside className="hidden lg:block lg:col-span-3 sticky top-24">
              <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs max-h-[calc(100dvh-7.5rem)] overflow-y-auto scrollbar-custom">
                <div className="mb-5 flex items-center justify-between border-b border-line pb-3.5">
                  <div className="flex items-center gap-2">
                    <FunnelIcon className="h-5 w-5 text-brand" aria-hidden="true" />
                    <h2 className="font-display text-base font-bold text-ink">Bộ lọc nâng cao</h2>
                  </div>
                  {activeFilterCount > 0 && (
                    <span className="rounded-full bg-brand px-2 py-0.5 text-xs font-bold text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </div>
                {renderFilterGroups()}
              </div>
            </aside>

            {/* Main Results Column */}
            <div className="lg:col-span-9 space-y-5">
              {/* Controls Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4 shadow-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => mobileFilterDialog.current?.showModal()}
                    className="inline-flex lg:hidden items-center gap-1.5 rounded-xl border border-line bg-canvas px-3.5 py-2 text-xs font-semibold text-ink cursor-pointer"
                  >
                    <AdjustmentsHorizontalIcon className="h-4 w-4 text-brand" aria-hidden="true" />
                    Bộ lọc {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
                  </button>

                  <span className="text-xs font-semibold text-ink-subtle mr-1">Tìm theo:</span>
                  {[
                    { key: 'both', label: 'Tất cả' },
                    { key: 'title', label: 'Tên việc làm' },
                    { key: 'company', label: 'Tên công ty' }
                  ].map((mode) => (
                    <button
                      key={mode.key}
                      type="button"
                      onClick={() => setSearchBy(mode.key)}
                      aria-pressed={searchBy === mode.key}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        searchBy === mode.key
                          ? 'bg-brand text-white'
                          : 'bg-canvas text-ink-muted hover:text-ink'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <span className="text-xs font-medium text-ink-subtle">
                    {loading ? 'Đang tìm...' : `${totalJobs} kết quả`}
                  </span>
                  <label htmlFor="job-sort" className="sr-only">Sắp xếp theo</label>
                  <select
                    id="job-sort"
                    value={sortOption}
                    onChange={(e) => setSortOption(e.target.value)}
                    className="rounded-xl border border-line bg-canvas px-3 py-2 text-xs font-semibold text-ink focus:border-brand focus:outline-none cursor-pointer"
                  >
                    <option value="default">Nổi bật & Mới nhất</option>
                    <option value="newest">Mới nhất</option>
                    <option value="oldest">Cũ nhất</option>
                    <option value="salaryDesc">Lương cao nhất</option>
                    <option value="salaryAsc">Lương thấp nhất</option>
                  </select>
                </div>
              </div>

              {/* Job List */}
              {loading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-36 rounded-2xl border border-line bg-surface p-5 animate-pulse">
                      <div className="flex gap-4">
                        <div className="h-14 w-14 rounded-xl bg-slate-200" />
                        <div className="flex-1 space-y-2.5">
                          <div className="h-5 w-2/3 rounded bg-slate-200" />
                          <div className="h-4 w-1/3 rounded bg-slate-200" />
                          <div className="h-4 w-1/2 rounded bg-slate-200" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : jobs.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-16 text-center">
                  <BriefcaseIcon className="mx-auto h-10 w-10 text-ink-subtle" aria-hidden="true" />
                  <h3 className="mt-3 font-display text-lg font-bold text-ink">
                    Không tìm thấy việc làm phù hợp
                  </h3>
                  <p className="mt-1 text-sm text-ink-muted">
                    Thử mở rộng từ khóa, bỏ bớt điều kiện lọc hoặc chọn địa điểm toàn quốc.
                  </p>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="mt-5 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark cursor-pointer"
                    >
                      Xoá tất cả bộ lọc
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {jobs.map((job, idx) => (
                    <div key={job._id || idx} ref={idx === jobs.length - 1 ? lastJobRef : undefined}>
                      <JobListItem job={job} majors={majors} specs={specs} />
                    </div>
                  ))}
                  {isFetchingMore && (
                    <p className="py-4 text-center text-sm text-ink-muted">Đang tải thêm việc làm...</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Filter Dialog */}
      <dialog
        ref={mobileFilterDialog}
        {...({ closedby: 'any' })}
        aria-labelledby="mobile-filter-title"
        className="modern-dialog m-auto w-[min(94vw,440px)] max-h-[88dvh] rounded-2xl border border-line bg-surface p-0 text-ink shadow-2xl"
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-line bg-surface px-5 py-4">
          <h1 id="mobile-filter-title" className="font-display text-base font-bold">
            Lọc việc làm nâng cao
          </h1>
          <button
            type="button"
            onClick={() => mobileFilterDialog.current?.close()}
            aria-label="Đóng bộ lọc"
            className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted cursor-pointer"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[68dvh] overflow-y-auto p-5">{renderFilterGroups()}</div>
        <div className="border-t border-line bg-surface px-5 py-3.5">
          <button
            type="button"
            onClick={() => mobileFilterDialog.current?.close()}
            className="w-full rounded-xl bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-dark cursor-pointer"
          >
            Xem {totalJobs} kết quả
          </button>
        </div>
      </dialog>
    </>
  )
}

export default JobList
