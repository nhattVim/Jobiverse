import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Select from 'react-select'
import makeAnimated from 'react-select/animated'
import { toast } from 'react-toastify'
import { Editor } from '@tinymce/tinymce-react'
import apiFetch from '../services/api'
import BannerText from '../components/BannerText'

const animatedComponents = makeAnimated()

const selectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: '48px',
    borderRadius: '12px',
    borderColor: state.isFocused ? '#1d4ed8' : '#e2e8f0',
    boxShadow: state.isFocused ? '0 0 0 2px rgba(29, 78, 216, 0.2)' : 'none',
    backgroundColor: '#ffffff',
    '&:hover': { borderColor: state.isFocused ? '#1d4ed8' : '#cbd5e1' }
  }),
  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
  menu: (base) => ({
    ...base,
    zIndex: 9999,
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 12px 28px -6px rgba(15, 23, 42, 0.14)',
    overflow: 'hidden'
  }),
  multiValue: (base) => ({
    ...base,
    backgroundColor: '#eff6ff',
    borderRadius: '8px'
  }),
  multiValueLabel: (base) => ({
    ...base,
    color: '#1d4ed8',
    fontWeight: 600
  }),
  multiValueRemove: (base) => ({
    ...base,
    color: '#1d4ed8',
    '&:hover': { backgroundColor: '#dbeafe', color: '#1e3a8a' }
  })
}

const JobEditor = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(!!id)
  const [submitting, setSubmitting] = useState(false)
  const [majors, setMajors] = useState([])
  const [specs, setSpecs] = useState([])
  const [provinces, setProvinces] = useState([])
  const [districts, setDistricts] = useState([])
  const [wards, setWards] = useState([])
  const [form, setForm] = useState({
    title: '',
    description: '',
    location: { province: '', district: '', ward: '' },
    major: [],
    specialization: [],
    content: '',
    workingTime: '',
    salary: '',
    expRequired: 0,
    deadline: '',
    hiringCount: 1,
    workType: 'online',
    education: '',
    gpa: ''
  })

  useEffect(() => {
    let ignore = false
    Promise.all([
      apiFetch('/majors', 'GET').catch(() => []),
      apiFetch('/specs', 'GET').catch(() => []),
      apiFetch('/openapi/locations').catch(() => [])
    ]).then(([majorData, specData, locationData]) => {
      if (ignore) return
      setMajors(Array.isArray(majorData) ? majorData : [])
      setSpecs(Array.isArray(specData) ? specData : [])
      setProvinces(Array.isArray(locationData) ? locationData : [])
    })
    return () => { ignore = true }
  }, [])

  useEffect(() => {
    if (!id) return
    let ignore = false
    apiFetch(`/projects/detail/${id}`, 'GET')
      .then((data) => {
        if (ignore || !data) return
        setForm({
          title: data.title || '',
          description: data.description || '',
          location: {
            province: data.location?.province || '',
            district: data.location?.district || '',
            ward: data.location?.ward || ''
          },
          major: (data.major || []).map((m) => (typeof m === 'object' ? m._id : m)),
          specialization: (data.specialization || []).map((s) => (typeof s === 'object' ? s._id : s)),
          content: data.content || '',
          workingTime: data.workingTime || '',
          salary: data.salary ?? '',
          expRequired: data.expRequired ?? 0,
          deadline: data.deadline || '',
          hiringCount: data.hiringCount ?? 1,
          workType: data.workType || 'online',
          education: data.education || '',
          gpa: data.gpa || ''
        })
      })
      .catch((err) => {
        if (!ignore) {
          toast.error('Không tải được tin tuyển dụng: ' + err.message)
          navigate('/job-manager')
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => { ignore = true }
  }, [id, navigate])

  // Hydrate districts & wards when editing an existing job
  useEffect(() => {
    if (!provinces.length || !form.location.province) return
    const p = provinces.find((item) => item.name === form.location.province)
    const nextDistricts = p?.districts || []
    setDistricts(nextDistricts)
    if (form.location.district) {
      const d = nextDistricts.find((item) => item.name === form.location.district)
      setWards(d?.wards || [])
    }
  }, [provinces, form.location.province, form.location.district])

  const handleChange = (e) => {
    const { name, value, type } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? '' : Number(value)) : value
    }))
  }

  const handleProvinceChange = (provinceName) => {
    const selected = provinces.find((p) => p.name === provinceName)
    setForm((prev) => ({
      ...prev,
      location: { province: provinceName, district: '', ward: '' }
    }))
    setDistricts(selected?.districts || [])
    setWards([])
  }

  const handleDistrictChange = (districtName) => {
    const selected = districts.find((d) => d.name === districtName)
    setForm((prev) => ({
      ...prev,
      location: { ...prev.location, district: districtName, ward: '' }
    }))
    setWards(selected?.wards || [])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) return toast.error('Vui lòng nhập tiêu đề công việc')
    if (!form.location.province) return toast.error('Vui lòng chọn tỉnh/thành phố')
    if (!form.description.trim()) return toast.error('Vui lòng nhập mô tả công việc')

    setSubmitting(true)
    const payload = {
      title: form.title.trim(),
      description: form.description,
      content: form.content,
      location: form.location,
      major: form.major,
      specialization: form.specialization,
      workingTime: form.workingTime,
      salary: Number(form.salary) || 0,
      expRequired: Number(form.expRequired) || 0,
      deadline: form.deadline || undefined,
      hiringCount: Number(form.hiringCount) || 1,
      workType: form.workType || 'online',
      education: form.education,
      gpa: form.gpa
    }

    try {
      if (id) {
        await apiFetch(`/projects/my/${id}`, 'PUT', payload)
        toast.success('Đã cập nhật tin tuyển dụng')
      } else {
        await apiFetch('/projects/my', 'POST', payload)
        toast.success('Đã đăng tin tuyển dụng thành công')
      }
      navigate('/job-manager')
    } catch (err) {
      toast.error('Lưu bài đăng thất bại: ' + err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="container-responsive py-16 text-center text-sm text-ink-muted">
        Đang tải thông tin tin tuyển dụng...
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-16">
      <BannerText
        title={id ? 'Chỉnh sửa tin tuyển dụng' : 'Đăng tin tuyển dụng mới'}
        caption="Mô tả rõ ràng quyền lợi, mức lương và yêu cầu chuyên môn để thu hút đúng ứng viên chất lượng."
      />

      <div className="container-responsive py-8 sm:py-12">
        <form onSubmit={handleSubmit} className="mx-auto max-w-4xl">
          <section className="rounded-3xl border border-line bg-surface p-6 sm:p-10 shadow-xs space-y-6">
            <h2 className="font-display text-2xl font-bold text-ink">Chi tiết công việc</h2>

            <div>
              <label htmlFor="job-title" className="mb-1.5 block text-sm font-semibold text-ink">
                Tiêu đề công việc *
              </label>
              <input
                id="job-title"
                type="text"
                name="title"
                required
                value={form.title}
                onChange={handleChange}
                className="input-field input-field-focus w-full"
                placeholder="VD: Thực tập sinh Frontend ReactJS (Có trợ cấp)"
              />
            </div>

            <div>
              <span className="mb-1.5 block text-sm font-semibold text-ink">Địa điểm làm việc *</span>
              <div className="grid gap-3 sm:grid-cols-3">
                <select
                  aria-label="Chọn tỉnh/thành phố"
                  value={form.location.province}
                  onChange={(e) => handleProvinceChange(e.target.value)}
                  className="input-field input-field-focus w-full"
                >
                  <option value="">Chọn tỉnh/thành phố</option>
                  {provinces.map((p) => (
                    <option key={p.code} value={p.name}>{p.name}</option>
                  ))}
                </select>

                <select
                  aria-label="Chọn quận/huyện"
                  value={form.location.district}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  disabled={!districts.length}
                  className="input-field input-field-focus w-full disabled:opacity-50"
                >
                  <option value="">Chọn quận/huyện</option>
                  {districts.map((d) => (
                    <option key={d.code} value={d.name}>{d.name}</option>
                  ))}
                </select>

                <select
                  aria-label="Chọn phường/xã"
                  value={form.location.ward}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, location: { ...prev.location, ward: e.target.value } }))
                  }
                  disabled={!wards.length}
                  className="input-field input-field-focus w-full disabled:opacity-50"
                >
                  <option value="">Chọn phường/xã</option>
                  {wards.map((w) => (
                    <option key={w.code} value={w.name}>{w.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="job-workType" className="mb-1.5 block text-sm font-semibold text-ink">
                  Hình thức làm việc
                </label>
                <select
                  id="job-workType"
                  name="workType"
                  value={form.workType}
                  onChange={handleChange}
                  className="input-field input-field-focus w-full"
                >
                  <option value="online">Online</option>
                  <option value="offline">Offline</option>
                </select>
              </div>

              <div>
                <label htmlFor="job-salary" className="mb-1.5 block text-sm font-semibold text-ink">
                  Mức lương / Trợ cấp (VNĐ)
                </label>
                <input
                  id="job-salary"
                  type="number"
                  min={0}
                  name="salary"
                  value={form.salary}
                  onChange={handleChange}
                  className="input-field input-field-focus w-full"
                  placeholder="VD: 6000000 (0 = Thỏa thuận)"
                />
              </div>

              <div>
                <label htmlFor="job-count" className="mb-1.5 block text-sm font-semibold text-ink">
                  Số lượng tuyển
                </label>
                <input
                  id="job-count"
                  type="number"
                  min={1}
                  name="hiringCount"
                  value={form.hiringCount}
                  onChange={handleChange}
                  className="input-field input-field-focus w-full"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="job-exp" className="mb-1.5 block text-sm font-semibold text-ink">
                  Kinh nghiệm (năm)
                </label>
                <input
                  id="job-exp"
                  type="number"
                  min={0}
                  name="expRequired"
                  value={form.expRequired}
                  onChange={handleChange}
                  className="input-field input-field-focus w-full"
                />
              </div>

              <div>
                <label htmlFor="job-edu" className="mb-1.5 block text-sm font-semibold text-ink">
                  Trình độ học vấn
                </label>
                <input
                  id="job-edu"
                  type="text"
                  name="education"
                  value={form.education}
                  onChange={handleChange}
                  className="input-field input-field-focus w-full"
                  placeholder="VD: Sinh viên năm 3-4 / Đại học"
                />
              </div>

              <div>
                <label htmlFor="job-gpa" className="mb-1.5 block text-sm font-semibold text-ink">
                  GPA tối thiểu
                </label>
                <input
                  id="job-gpa"
                  type="text"
                  name="gpa"
                  value={form.gpa}
                  onChange={handleChange}
                  className="input-field input-field-focus w-full"
                  placeholder="VD: 3.0 / 4.0"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="job-time" className="mb-1.5 block text-sm font-semibold text-ink">
                  Thời gian làm việc
                </label>
                <input
                  id="job-time"
                  type="text"
                  name="workingTime"
                  value={form.workingTime}
                  onChange={handleChange}
                  className="input-field input-field-focus w-full"
                  placeholder="VD: Part-time 20h/tuần hoặc Toàn thời gian"
                />
              </div>

              <div>
                <label htmlFor="job-deadline" className="mb-1.5 block text-sm font-semibold text-ink">
                  Hạn nộp hồ sơ
                </label>
                <input
                  id="job-deadline"
                  type="date"
                  name="deadline"
                  value={form.deadline ? new Date(form.deadline).toISOString().slice(0, 10) : ''}
                  onChange={handleChange}
                  className="input-field input-field-focus w-full"
                />
              </div>
            </div>

            <div className="relative z-30 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-ink">Ngành học liên quan</label>
                <Select
                  isMulti
                  closeMenuOnSelect={false}
                  components={animatedComponents}
                  styles={selectStyles}
                  menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                  menuPosition="fixed"
                  placeholder="Chọn ngành..."
                  options={majors.map((m) => ({ value: m._id, label: m.name }))}
                  value={form.major
                    .map((mid) => {
                      const m = majors.find((item) => item._id === mid)
                      return m ? { value: m._id, label: m.name } : null
                    })
                    .filter(Boolean)}
                  onChange={(selected) =>
                    setForm((prev) => ({ ...prev, major: (selected || []).map((s) => s.value) }))
                  }
                  className="text-sm"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-ink">Chuyên ngành</label>
                <Select
                  isMulti
                  closeMenuOnSelect={false}
                  components={animatedComponents}
                  styles={selectStyles}
                  menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                  menuPosition="fixed"
                  placeholder="Chọn chuyên ngành..."
                  options={specs
                    .filter((s) => !form.major.length || form.major.includes(s.major))
                    .map((s) => ({ value: s._id, label: s.name }))}
                  value={form.specialization
                    .map((sid) => {
                      const sp = specs.find((item) => item._id === sid)
                      return sp ? { value: sp._id, label: sp.name } : null
                    })
                    .filter(Boolean)}
                  onChange={(selected) =>
                    setForm((prev) => ({
                      ...prev,
                      specialization: (selected || []).map((s) => s.value)
                    }))
                  }
                  className="text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-ink">Mô tả công việc *</label>
              <Editor
                tinymceScriptSrc="/tinymce/js/tinymce/tinymce.min.js"
                apiKey="no-api-key"
                value={form.description}
                onEditorChange={(newValue) => setForm((prev) => ({ ...prev, description: newValue }))}
                init={{
                  height: 260,
                  statusbar: false,
                  menubar: false,
                  license_key: 'gpl',
                  plugins: ['link', 'table', 'lists'],
                  toolbar: 'undo redo | bold italic | alignleft aligncenter alignright | bullist numlist'
                }}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-ink">Yêu cầu ứng viên & Quyền lợi</label>
              <Editor
                tinymceScriptSrc="/tinymce/js/tinymce/tinymce.min.js"
                apiKey="no-api-key"
                value={form.content}
                onEditorChange={(newValue) => setForm((prev) => ({ ...prev, content: newValue }))}
                init={{
                  height: 260,
                  statusbar: false,
                  menubar: false,
                  license_key: 'gpl',
                  plugins: ['link', 'table', 'lists'],
                  toolbar: 'undo redo | bold italic | alignleft aligncenter alignright | bullist numlist'
                }}
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="rounded-xl border border-line bg-canvas px-5 py-2.5 text-sm font-semibold text-ink hover:bg-surface-muted cursor-pointer"
              >
                Huỷ
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Đang lưu...' : id ? 'Cập nhật tin' : 'Đăng tin ngay'}
              </button>
            </div>
          </section>
        </form>
      </div>
    </div>
  )
}

export default JobEditor
