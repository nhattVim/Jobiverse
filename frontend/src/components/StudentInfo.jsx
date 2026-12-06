import React, { useState, useEffect } from 'react'
import apiFetch from '../services/api'

const StudentInfo = ({
  profile,
  email,
  handleChange,
  handleSubmit,
  loadingSubmit
}) => {
  const [majorList, setMajorList] = useState([])
  const [specList, setSpecList] = useState([])

  const fieldConfigs = {
    name: {
      label: 'Họ và tên',
      required: true,
      placeholder: 'VD: Nguyễn Văn A',
      type: 'text'
    },
    mssv: {
      label: 'Mã sinh viên',
      required: true,
      placeholder: 'VD: 4551050232',
      type: 'text'
    },
    university: {
      label: 'Trường đại học / Cao đẳng',
      required: true,
      placeholder: 'VD: Đại học Quy Nhơn',
      type: 'text'
    }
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

  return (
    <form onSubmit={handleSubmit}>
      <section className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-xs">
        <div className="border-b border-line pb-5 mb-6">
          <h2 className="font-display text-xl font-bold text-ink">Cài đặt thông tin sinh viên</h2>
          <p className="mt-1 text-xs sm:text-sm text-ink-muted">
            Các trường có dấu <span className="font-semibold text-rose-600">*</span> là thông tin bắt buộc để gợi ý việc làm phù hợp.
          </p>
        </div>

        <div className="space-y-5 max-w-2xl">
          {Object.entries(fieldConfigs).map(([key, config]) => (
            <div key={key}>
              <label htmlFor={`student-${key}`} className="mb-1.5 block text-sm font-semibold text-ink">
                {config.label}{' '}
                {config.required && <span className="text-rose-600">*</span>}
              </label>
              <input
                id={`student-${key}`}
                type={config.type}
                name={key}
                required={config.required}
                value={profile[key] || ''}
                onChange={handleChange}
                placeholder={config.placeholder}
                className="input-field input-field-focus w-full"
              />
            </div>
          ))}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="student-major" className="mb-1.5 block text-sm font-semibold text-ink">
                Ngành học
              </label>
              <select
                id="student-major"
                name="major"
                value={profile.major || ''}
                onChange={handleChange}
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
              <label htmlFor="student-spec" className="mb-1.5 block text-sm font-semibold text-ink">
                Chuyên ngành
              </label>
              <select
                id="student-spec"
                name="specialization"
                value={profile.specialization || ''}
                onChange={handleChange}
                className="input-field input-field-focus w-full"
              >
                <option value="">-- Chọn chuyên ngành --</option>
                {specList
                  .filter((spec) => spec.major === profile.major)
                  .map((spec) => (
                    <option key={spec._id} value={spec._id}>
                      {spec.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="student-email" className="mb-1.5 block text-sm font-semibold text-ink">
              Email đăng nhập <span className="text-rose-600">*</span>
            </label>
            <input
              id="student-email"
              type="email"
              name="email"
              value={email}
              readOnly
              className="input-field w-full bg-surface-muted text-ink-muted cursor-not-allowed"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loadingSubmit}
              className="rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark transition-colors cursor-pointer disabled:opacity-50"
            >
              {loadingSubmit ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </div>
      </section>
    </form>
  )
}

export default StudentInfo
