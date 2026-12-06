import { useEffect, useCallback, useState, useContext } from 'react'
import {
  useParams,
  useNavigate,
  useLocation,
  useSearchParams
} from 'react-router-dom'
import { toast } from 'react-toastify'
import Banner from '../components/Banner'
import { ROUTES } from '../routes/routePaths'
import ApplyPopup from '../components/ApplyPopup'
import { UserContext } from '../contexts/UserContext'
import apiFetch from '../services/api'
import CVPreviewModal from '../components/CVPreviewModal'
import PdfModal from '../components/PdfModal'
import { ApplicationStatusContext } from '../contexts/ApplicationStatusContext'
import JobInfo from '../components/JobInfo'
import Applicants from '../components/Applicants'
import Accepted from '../components/Accepted'
import Invited from '../components/Invited'
import Pagination from '../components/Pagination'

const JobDetail = () => {
  const { id } = useParams()
  const { user } = useContext(UserContext)
  const { statusMap, loading } = useContext(ApplicationStatusContext)
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()

  const [isOpen, setIsOpen] = useState(searchParams.get('openApply') === 'true')
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '')
  const [province, setProvince] = useState('')
  const [isFavorited, setIsFavorited] = useState(searchParams.get('isFavorited') === 'true')
  const [project, setProject] = useState(null)
  const [applicantDetails, setApplicantDetails] = useState([])
  const [acceptedDetails, setAcceptedDetails] = useState([])
  const [invitedDetails, setInvitedDetails] = useState([])
  const [previewId, setPreviewId] = useState(null)
  const [cvType, setCvType] = useState('')
  const [activeTab, setActiveTab] = useState('job')
  const [applicantsPage, setApplicantsPage] = useState(1)
  const [applicantsLimit] = useState(10)
  const [applicantsPagination, setApplicantsPagination] = useState(null)

  const isOwner = Boolean(user && project?.account?._id === user._id)

  const fetchFullProjectData = useCallback(async (page = applicantsPage) => {
    try {
      const res = await apiFetch(`/projects/detail/${id}?page=${page}&limit=${applicantsLimit}`, 'GET')
      setProject(res)
      setApplicantsPagination(res.applicantsPagination)

      const pending = res.pendingApplicants || []
      const accepted = []
      const invited = []

      res.applicants?.forEach((applicant) => {
        if (applicant.status === 'accepted') accepted.push(applicant)
        else if (applicant.status === 'invited' || applicant.status === 'declinedInvitation') {
          invited.push(applicant)
        }
      })

      setApplicantDetails(pending)
      setAcceptedDetails(accepted)
      setInvitedDetails(invited)
    } catch (error) {
      toast.error('Không thể tải thông tin tin tuyển dụng')
      console.error('Error fetching project data:', error)
    }
  }, [id, applicantsPage, applicantsLimit])

  // Verify real favorite status from backend when user is logged in
  useEffect(() => {
    if (!user || !id) return
    apiFetch('/favorites', 'GET')
      .then((list) => {
        if (Array.isArray(list)) {
          setIsFavorited(list.some((f) => f.project?._id === id))
        }
      })
      .catch(() => {})
  }, [user, id])

  useEffect(() => {
    fetchFullProjectData(applicantsPage)
  }, [isOpen, fetchFullProjectData, applicantsPage])

  const handleFavorite = async () => {
    if (!user) {
      toast.info('Vui lòng đăng nhập để lưu việc làm')
      navigate(ROUTES.LOGIN)
      return
    }
    const nextState = !isFavorited
    setIsFavorited(nextState)
    try {
      if (nextState) {
        await apiFetch('/favorites', 'POST', { projectId: project._id })
        toast.success('Đã lưu vào việc làm yêu thích')
      } else {
        await apiFetch(`/favorites/${project._id}`, 'DELETE')
        toast.info('Đã bỏ lưu việc làm')
      }
    } catch {
      setIsFavorited(!nextState)
      toast.error('Không thể cập nhật trạng thái lưu')
    }
  }

  const handleApplyClick = async (studentId, action, payload = {}) => {
    try {
      await apiFetch(`/projects/${id}/respond/${studentId}`, 'POST', {
        action,
        ...payload
      })
      await fetchFullProjectData()
      toast.success('Đã cập nhật trạng thái ứng viên')
    } catch (error) {
      toast.error(`Thao tác thất bại: ${error?.message || 'Đã xảy ra lỗi'}`)
    }
  }

  const closePopup = () => {
    setIsOpen(false)
    const params = new URLSearchParams(location.search)
    params.delete('openApply')
    navigate(`${location.pathname}${params.toString() ? `?${params.toString()}` : ''}`, { replace: true })
  }

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (searchQuery.trim()) params.set('q', searchQuery.trim())
    if (province) params.set('province', province)
    navigate(`${ROUTES.JOB_LIST}${params.toString() ? `?${params.toString()}` : ''}`)
  }

  if (!project || loading) {
    return (
      <>
        <Banner
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          province={province}
          setProvince={setProvince}
          onClick={handleSearch}
        />
        <div className="container-responsive py-10">
          <div className="grid gap-8 lg:grid-cols-12 animate-pulse">
            <div className="lg:col-span-8 space-y-6">
              <div className="h-52 rounded-2xl bg-surface border border-line" />
              <div className="h-80 rounded-2xl bg-surface border border-line" />
            </div>
            <div className="lg:col-span-4 space-y-6">
              <div className="h-60 rounded-2xl bg-surface border border-line" />
              <div className="h-48 rounded-2xl bg-surface border border-line" />
            </div>
          </div>
        </div>
      </>
    )
  }

  const applicantStatus = statusMap[project._id]?.status

  const tabs = [
    { key: 'job', label: 'Tin tuyển dụng' },
    { key: 'applicants', label: `Ứng viên ứng tuyển (${applicantsPagination?.total ?? applicantDetails.length})` },
    { key: 'accepted', label: `Đã tuyển (${acceptedDetails.length})` },
    { key: 'invited', label: `Đã mời (${invitedDetails.length})` }
  ]

  return (
    <>
      {isOpen && (
        <ApplyPopup
          closePopup={closePopup}
          applyTitle={project.title}
          projectId={project._id}
          toast={toast}
        />
      )}

      {previewId &&
        (cvType === 'CVUpload' ? (
          <PdfModal cvId={previewId} onClose={() => setPreviewId(null)} />
        ) : (
          <CVPreviewModal cvId={previewId} onClose={() => setPreviewId(null)} />
        ))}

      <Banner
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        province={province}
        setProvince={setProvince}
        onClick={handleSearch}
      />

      <section className="py-8 sm:py-12">
        <div className="container-responsive">
          {isOwner && (
            <div
              role="tablist"
              aria-label="Quản lý tin tuyển dụng"
              className="mb-8 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface p-2 shadow-xs"
            >
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                    activeTab === tab.key
                      ? 'bg-brand text-white shadow-xs'
                      : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {activeTab === 'job' && (
            <JobInfo
              project={project}
              isOwner={isOwner}
              applicantStatus={applicantStatus}
              setIsOpen={setIsOpen}
              isFavorited={isFavorited}
              handleFavorite={handleFavorite}
              id={id}
              toast={toast}
              fetchFullProjectData={fetchFullProjectData}
            />
          )}

          {activeTab === 'applicants' && isOwner && (
            <div className="space-y-6">
              <Applicants
                applicantDetails={applicantDetails}
                setPreviewId={setPreviewId}
                setCvType={setCvType}
                handleApplyClick={handleApplyClick}
              />
              {applicantsPagination && applicantDetails.length > 0 && applicantsPagination.totalPages > 1 && (
                <div className="flex justify-center">
                  <Pagination
                    currentPage={applicantsPagination.page}
                    totalPages={applicantsPagination.totalPages}
                    onPageChange={setApplicantsPage}
                  />
                </div>
              )}
            </div>
          )}

          {activeTab === 'accepted' && isOwner && (
            <Accepted
              acceptedDetails={acceptedDetails}
              setPreviewId={setPreviewId}
              setCvType={setCvType}
            />
          )}

          {activeTab === 'invited' && isOwner && (
            <Invited
              invitedDetails={invitedDetails}
              setInvitedDetails={setInvitedDetails}
              setPreviewId={setPreviewId}
              setCvType={setCvType}
              id={id}
              reload={fetchFullProjectData}
              toast={toast}
            />
          )}
        </div>
      </section>
    </>
  )
}

export default JobDetail
