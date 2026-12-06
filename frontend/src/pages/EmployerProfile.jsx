import React, { useContext, useState } from 'react'
import Profile from '../components/Profile'
import { useNavigate } from 'react-router-dom'
import apiFetch from '../services/api'
import SpinnerLoading from '../shared/loading/SpinnerLoading'
import { UserContext } from '../contexts/UserContext'

const EmployerProfile = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    representativeName: '',
    companyName: '',
    industry: '',
    position: '',
    companyInfo: '',
    businessScale: '',
    prove: '',
    address: ''
  })
  const { setUser, updateTimestamp } = useContext(UserContext)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const requiredFields = ['representativeName', 'companyName', 'position']
    for (const field of requiredFields) {
      if (!form[field]) {
        setError('Vui lòng điền đầy đủ thông tin bắt buộc.')
        return
      }
    }

    setError('')
    setLoading(true)

    try {
      await apiFetch('/employers/me', 'POST', form)
      await apiFetch('/account/profile', 'PUT')
      const user = await apiFetch('/account/detail', 'GET')
      updateTimestamp()
      setUser(user)
      navigate('/')
    } catch (err) {
      console.error(err)
      setError(err.message || 'Tạo hồ sơ doanh nghiệp thất bại, vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Profile
      title="Tạo hồ sơ nhà tuyển dụng"
      caption="Bắt đầu hành trình tuyển dụng hiệu quả bằng cách xây dựng hồ sơ doanh nghiệp rõ ràng, uy tín và minh bạch."
    >
      <form onSubmit={handleSubmit}>
        <section className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-sm">
          <h2 className="font-display text-xl font-bold text-ink mb-6">Thông tin nhà tuyển dụng</h2>
          {error && (
            <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
              {error}
            </p>
          )}
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="ep-rep" className="mb-1.5 block text-sm font-semibold text-ink">
                  Họ và tên người đại diện <span className="text-rose-600">*</span>
                </label>
                <input
                  id="ep-rep"
                  type="text"
                  name="representativeName"
                  required
                  value={form.representativeName}
                  onChange={handleChange}
                  className="input-field input-field-focus w-full"
                  placeholder="Nhập họ tên HR / Đại diện"
                />
              </div>

              <div>
                <label htmlFor="ep-company" className="mb-1.5 block text-sm font-semibold text-ink">
                  Tên công ty <span className="text-rose-600">*</span>
                </label>
                <input
                  id="ep-company"
                  type="text"
                  name="companyName"
                  required
                  value={form.companyName}
                  onChange={handleChange}
                  className="input-field input-field-focus w-full"
                  placeholder="Tên công ty / Tổ chức"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="ep-industry" className="mb-1.5 block text-sm font-semibold text-ink">
                  Lĩnh vực hoạt động
                </label>
                <input
                  id="ep-industry"
                  type="text"
                  name="industry"
                  value={form.industry}
                  onChange={handleChange}
                  className="input-field input-field-focus w-full"
                  placeholder="Công nghệ, Tài chính, Giáo dục..."
                />
              </div>

              <div>
                <label htmlFor="ep-position" className="mb-1.5 block text-sm font-semibold text-ink">
                  Chức vụ công tác <span className="text-rose-600">*</span>
                </label>
                <input
                  id="ep-position"
                  type="text"
                  name="position"
                  required
                  value={form.position}
                  onChange={handleChange}
                  className="input-field input-field-focus w-full"
                  placeholder="VD: HR Manager"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="ep-scale" className="mb-1.5 block text-sm font-semibold text-ink">
                  Loại hình doanh nghiệp
                </label>
                <select
                  id="ep-scale"
                  name="businessScale"
                  value={form.businessScale}
                  onChange={handleChange}
                  className="input-field input-field-focus w-full"
                >
                  <option value="">-- Chọn loại hình --</option>
                  <option value="Private individuals">Cá nhân</option>
                  <option value="Companies">Doanh nghiệp / Công ty</option>
                </select>
              </div>

              <div>
                <label htmlFor="ep-prove" className="mb-1.5 block text-sm font-semibold text-ink">
                  Mã số thuế
                </label>
                <input
                  id="ep-prove"
                  type="text"
                  name="prove"
                  value={form.prove}
                  onChange={handleChange}
                  className="input-field input-field-focus w-full"
                  placeholder="Nhập mã số thuế doanh nghiệp"
                />
              </div>
            </div>

            <div>
              <label htmlFor="ep-address" className="mb-1.5 block text-sm font-semibold text-ink">
                Địa chỉ trụ sở
              </label>
              <input
                id="ep-address"
                type="text"
                name="address"
                value={form.address}
                onChange={handleChange}
                className="input-field input-field-focus w-full"
                placeholder="Nhập địa chỉ công ty"
              />
            </div>

            <div>
              <label htmlFor="ep-info" className="mb-1.5 block text-sm font-semibold text-ink">
                Mô tả công ty
              </label>
              <textarea
                id="ep-info"
                name="companyInfo"
                value={form.companyInfo}
                onChange={handleChange}
                rows={4}
                className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 transition-colors"
                placeholder="Giới thiệu ngắn về doanh nghiệp..."
              />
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

export default EmployerProfile
