import React, { useState, useEffect, useContext, useRef } from 'react'
import { ChevronLeftIcon, ChevronRightIcon, BriefcaseIcon } from '@heroicons/react/24/outline'
import { UserContext } from '../contexts/UserContext'
import { ApplicationStatusContext } from '../contexts/ApplicationStatusContext'
import apiFetch from '../services/api'
import JobCard from '../components/JobCard'

const RcmJob = ({ id, title }) => {
  const [projects, setProjects] = useState([])
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const trackRef = useRef(null)
  const { user } = useContext(UserContext)
  const { fetchAppliedStatus } = useContext(ApplicationStatusContext)

  const scrollTrack = (direction) => {
    const el = trackRef.current
    if (!el) return
    const offset = Math.max(300, Math.round(el.clientWidth * 0.8))
    el.scrollBy({ left: direction * offset, behavior: 'smooth' })
  }

  useEffect(() => {
    let ignore = false
    const loadProjectsAndFavorites = async () => {
      setLoading(true)
      try {
        const favoritesPromise = user
          ? apiFetch('/favorites', 'GET').catch(() => [])
          : Promise.resolve([])

        const [projectsData, favoritesData] = await Promise.all([
          apiFetch(`/projects/rcm/${id}`, 'GET').catch(() => []),
          favoritesPromise
        ])

        if (ignore) return
        const list = Array.isArray(projectsData) ? projectsData : []
        setProjects(list)
        setFavorites(
          Array.isArray(favoritesData)
            ? favoritesData
              .filter((fav) => fav.project?._id && list.some((proj) => proj._id === fav.project._id))
              .map((fav) => fav.project._id)
            : []
        )
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    fetchAppliedStatus()
    loadProjectsAndFavorites()
    return () => { ignore = true }
  }, [user, fetchAppliedStatus, id])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        {title}
        {projects.length > 1 && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollTrack(-1)}
              aria-label="Cuộn sang trái danh sách việc làm tương tự"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-canvas text-ink hover:border-brand hover:text-brand transition-colors cursor-pointer"
            >
              <ChevronLeftIcon className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(1)}
              aria-label="Cuộn sang phải danh sách việc làm tương tự"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-canvas text-ink hover:border-brand hover:text-brand transition-colors cursor-pointer"
            >
              <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex gap-5 overflow-hidden pt-2 pb-4">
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
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-canvas py-10 text-center">
          <BriefcaseIcon className="h-8 w-8 text-ink-subtle" aria-hidden="true" />
          <p className="mt-2 text-sm text-ink-muted">Hiện tại chưa có việc làm tương tự phù hợp.</p>
        </div>
      ) : (
        <div
          ref={trackRef}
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
  )
}

export default RcmJob
