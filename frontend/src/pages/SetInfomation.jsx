import React, { useState, useEffect, useContext } from 'react'
import Sidebar from '../components/Sidebar'
import apiFetch from '../services/api'
import BannerText from '../components/BannerText'
import { toast } from 'react-toastify'
import { UserContext } from '../contexts/UserContext'
import EmployerInfo from '../components/EmployerInfo'
import StudentInfo from '../components/StudentInfo'

const defaultProfiles = {
  student: {
    name: '',
    mssv: '',
    major: '',
    specialization: '',
    university: '',
    interests: ['']
  },
  employer: {
    companyName: '',
    representativeName: '',
    position: '',
    companyInfo: '',
    businessScale: '',
    industry: '',
    address: '',
    prove: '',
    website: '',
    companySize: '',
    verificationStatus: 'pending',
    interests: ['']
  }
}

const SetInformation = () => {
  const [profile, setProfile] = useState({})
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingSubmit, setLoadingSubmit] = useState(false)
  const { user, setUser } = useContext(UserContext)

  const fetchProfile = async (type, endpoint) => {
    const profileData = await apiFetch(endpoint)
    if (!profileData) return

    const defaultData = defaultProfiles[type]
    const filledProfile = Object.fromEntries(
      Object.entries(defaultData).map(([key, defaultValue]) => [
        key,
        profileData[key] ?? defaultValue
      ])
    )
    setProfile(filledProfile)
  }

  useEffect(() => {
    setEmail(user?.email || '')
    if (!user?.role) return

    const loadData = async () => {
      setLoading(true)
      try {
        if (user.role === 'student') {
          await fetchProfile('student', '/students/me')
        } else if (user.role === 'employer') {
          await fetchProfile('employer', '/employers/me')
        }
      } catch (err) {
        console.error('Fetch data failed:', err)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [user])

  const handleChange = (e) => {
    const { name, value } = e.target
    setProfile((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'major' ? { specialization: '' } : {})
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoadingSubmit(true)
    try {
      const endpoint = user.role === 'student' ? '/students/me' : '/employers/me'
      const { verificationStatus: _ignoreStatus, ...payload } = profile
      await apiFetch(endpoint, 'PUT', payload)

      const userDetail = await apiFetch('/account/detail', 'GET')
      setUser(userDetail)

      toast.success('Cập nhật thông tin thành công!')
    } catch (err) {
      console.error(err)
      toast.error(err.message || 'Cập nhật thất bại. Vui lòng thử lại.')
    } finally {
      setLoadingSubmit(false)
    }
  }

  const renderForm = () => {
    if (!user) return null
    if (user.role === 'student') {
      return (
        <StudentInfo
          profile={profile}
          email={email}
          handleChange={handleChange}
          handleSubmit={handleSubmit}
          loadingSubmit={loadingSubmit}
          setProfile={setProfile}
        />
      )
    }
    if (user.role === 'employer') {
      return (
        <EmployerInfo
          profile={profile}
          email={email}
          handleChange={handleChange}
          handleSubmit={handleSubmit}
          loadingSubmit={loadingSubmit}
        />
      )
    }
    return null
  }

  return (
    <div className="min-h-screen pb-16">
      <BannerText
        title="Thông tin cá nhân"
        caption="Hồ sơ ấn tượng bắt đầu từ những thông tin đầy đủ và rõ ràng. Cập nhật chính xác để nhà tuyển dụng và ứng viên dễ dàng kết nối."
      />

      <div className="container-responsive py-8 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <aside className="lg:col-span-3">
            <Sidebar />
          </aside>

          <div className="lg:col-span-9">
            {loading ? (
              <div className="h-72 rounded-3xl border border-line bg-surface animate-pulse" />
            ) : user?.role === 'admin' ? (
              <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-xs space-y-2.5">
                <h2 className="font-display text-xl font-bold text-ink">Tài khoản Quản trị viên</h2>
                <p className="text-sm text-ink-muted">
                  Email: <strong className="text-ink">{email}</strong>
                </p>
                <p className="text-sm text-ink-muted">
                  Bạn có toàn quyền kiểm duyệt tin tuyển dụng, xác minh doanh nghiệp và quản trị hệ thống.
                </p>
              </div>
            ) : (
              renderForm()
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default SetInformation
