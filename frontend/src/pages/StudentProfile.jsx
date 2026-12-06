import React, { useContext, useEffect, useState } from 'react'
import Profile from '../components/Profile'
import apiFetch from '../services/api'
import { useNavigate } from 'react-router-dom'
import { UserContext } from '../contexts/UserContext'
import SpinnerLoading from '../shared/loading/SpinnerLoading'

const StudentProfile = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '',
    mssv: '',
    major: '',
    specialization: '',
    interests: [''],
    university: ''
  })

  const [majorList, setMajorList] = useState([])
  const [specList, setSpecList] = useState([])
  const { setUser, updateTimestamp } = useContext(UserContext)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  useEffect(() => {
    let ignore = false
    Promise.all([
      apiFetch('/majors').catch(() => []),
      apiFetch('/specs').catch(() => [])
    ]).then(([majorsData, specsData]) => {
      if (ignore) return
      setMajorList(Array.isArray(majorsData) ? majorsData : [])
      setSpecList(Array.isArray(specsData) ? specsData : [])
    })
    return () => { ignore = true }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()

    const requiredFields = ['name', 'mssv', 'university']
    for (const field of requiredFields) {
      if (!form[field]) {
        setError('Vui lòng điền đầy đủ thông tin bắt buộc.')
        return
      }
    }

    setError('')
    setLoading(true)

    try {
      await apiFetch('/students/me', 'POST', form)
      await apiFetch('/account/profile', 'PUT')
      const user = await apiFetch('/account/detail', 'GET')
      updateTimestamp()
      setUser(user)
      navigate('/')
    } catch (err) {
      console.error(err)
      setError(err.message || 'Tạo hồ sơ thất bại, vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Profile
      title="Tạo hồ sơ ứng viên"
      caption="Xây dựng hồ sơ cá nhân đầy đủ để gây ấn tượng với nhà tuyển dụng và nhận đề xuất công việc phù hợp."
    >
      <form onSubmit={handleSubmit}>
        <section className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-sm">
          <h2 className="font-display text-xl font-bold text-ink mb-6">Thông tin ứng viên</h2>
          {error && (
            <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
              {error}
            </p>
          )}
          <div className="space-y-5">
            <div>
              <label htmlFor="sp-name" className="mb-1.5 block text-sm font-semibold text-ink">
                Họ và tên <span className="text-rose-600">*</span>
              </label>
              <input
                id="sp-name"
                type="text"
                name="name"
                required
                value={form.name}
                onChange={handleChange}
                className="input-field input-field-focus w-full"
                placeholder="VD: Nguyễn Văn A"
              />
            </div>

            <div>
              <label htmlFor="sp-mssv" className="mb-1.5 block text-sm font-semibold text-ink">
                Mã sinh viên <span className="text-rose-600">*</span>
              </label>
              <input
                id="sp-mssv"
                type="text"
                name="mssv"
                required
                value={form.mssv}
                onChange={handleChange}
                className="input-field input-field-focus w-full"
                placeholder="VD: 4551050232"
              />
            </div>

            <div>
              <label htmlFor="sp-university" className="mb-1.5 block text-sm font-semibold text-ink">
                Trường đại học / Cao đẳng <span className="text-rose-600">*</span>
              </label>
              <input
                id="sp-university"
                type="text"
                name="university"
                required
                value={form.university}
                onChange={handleChange}
                className="input-field input-field-focus w-full"
                placeholder="VD: Đại học Quy Nhơn"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="sp-major" className="mb-1.5 block text-sm font-semibold text-ink">
                  Ngành học
                </label>
                <select
                  id="sp-major"
                  name="major"
                  value={form.major}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      major: e.target.value,
                      specialization: ''
                    }))
                  }
                  className="input-field input-field-focus w-full"
                >
                  <option value="">-- Chọn ngành --</option>
                  {majorList.map((major) => (
                    <option key={major._id} value={major._id}>
                      {major.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sp-spec" className="mb-1.5 block text-sm font-semibold text-ink">
                  Chuyên ngành
                </label>
                <select
                  id="sp-spec"
                  name="specialization"
                  value={form.specialization}
                  onChange={handleChange}
                  className="input-field input-field-focus w-full"
                >
                  <option value="">-- Chọn chuyên ngành --</option>
                  {specList
                    .filter((spec) => spec.major === form.major)
                    .map((spec) => (
                      <option key={spec._id} value={spec._id}>
                        {spec.name}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="rounded-xl border border-line bg-canvas px-5 py-2.5 text-sm font-semibold text-ink hover:bg-surface-muted transition-colors cursor-pointer"
              >
                Huỷ
              </button>
              <button
                type="submit"
                className="relative rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark transition-colors cursor-pointer disabled:opacity-60"
                disabled={loading}
              >
                <span className={loading ? 'invisible' : 'visible'}>Hoàn tất</span>
                {loading && (
                  <SpinnerLoading
                    width={5}
                    height={5}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                  />
                )}
              </button>
            </div>
          </div>
        </section>
      </form>
    </Profile>
  )
}

export default StudentProfile
