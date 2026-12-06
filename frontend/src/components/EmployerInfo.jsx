import React from 'react'
import { CheckBadgeIcon, ClockIcon, XCircleIcon } from '@heroicons/react/24/outline'

const VERIFICATION_BADGES = {
  verified: {
    label: 'Doanh nghiệp đã xác minh',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    Icon: CheckBadgeIcon
  },
  rejected: {
    label: 'Hồ sơ xác minh bị từ chối',
    className: 'border-rose-200 bg-rose-50 text-rose-700',
    Icon: XCircleIcon
  },
  pending: {
    label: 'Đang chờ xác minh',
    className: 'border-amber-200 bg-amber-50 text-amber-800',
    Icon: ClockIcon
  }
}

const EmployerInfo = ({
  profile,
  email,
  handleChange,
  handleSubmit,
  loadingSubmit
}) => {
  const employerFields = {
    companyName: {
      label: 'Tên công ty / Tổ chức',
      required: true,
      type: 'text',
      placeholder: 'VD: FPT Software'
    },
    representativeName: {
      label: 'Tên người đại diện',
      required: true,
      type: 'text',
      placeholder: 'VD: Nguyễn Văn A'
    },
    position: {
      label: 'Chức vụ',
      required: true,
      type: 'text',
      placeholder: 'VD: Trưởng phòng Nhân sự'
    },
    businessScale: {
      label: 'Loại hình kinh doanh',
      type: 'select',
      options: [
        { value: '', label: '-- Chọn loại hình --' },
        { value: 'Private individuals', label: 'Cá nhân' },
        { value: 'Companies', label: 'Doanh nghiệp / Công ty' }
      ]
    },
    industry: {
      label: 'Lĩnh vực hoạt động',
      type: 'text',
      placeholder: 'Công nghệ, Giáo dục, Thương mại...'
    },
    companySize: {
      label: 'Quy mô nhân sự',
      type: 'text',
      placeholder: 'VD: 50 – 200 nhân viên'
    },
    address: {
      label: 'Địa chỉ trụ sở',
      type: 'text',
      placeholder: '123 Đường ABC, Quận XYZ'
    },
    prove: {
      label: 'Mã số thuế / Giấy phép kinh doanh',
      type: 'text',
      placeholder: 'Số giấy phép đăng ký kinh doanh'
    },
    website: {
      label: 'Website doanh nghiệp',
      type: 'url',
      placeholder: 'https://congty.vn'
    }
  }

  const badge = VERIFICATION_BADGES[profile.verificationStatus] || VERIFICATION_BADGES.pending
  const BadgeIcon = badge.Icon

  return (
    <form onSubmit={handleSubmit}>
      <section className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-5 mb-6">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">Cài đặt thông tin doanh nghiệp</h2>
            <p className="mt-1 text-xs sm:text-sm text-ink-muted">
              Các trường có dấu <span className="font-semibold text-rose-600">*</span> là thông tin bắt buộc.
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${badge.className}`}
          >
            <BadgeIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {badge.label}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {Object.entries(employerFields).map(([fieldName, field]) => (
            <div key={fieldName}>
              <label htmlFor={`employer-${fieldName}`} className="mb-1.5 block text-sm font-semibold text-ink">
                {field.label}{' '}
                {field.required && <span className="text-rose-600">*</span>}
              </label>
              {field.type === 'select' ? (
                <select
                  id={`employer-${fieldName}`}
                  name={fieldName}
                  value={profile[fieldName] || ''}
                  onChange={handleChange}
                  className="input-field input-field-focus w-full"
                >
                  {field.options.map((opt) => (
                    <option key={opt.value} value={opt.value} disabled={opt.value === ''}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={`employer-${fieldName}`}
                  type={field.type}
                  name={fieldName}
                  required={field.required}
                  value={profile[fieldName] || ''}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  className="input-field input-field-focus w-full"
                />
              )}
            </div>
          ))}

          <div>
            <label htmlFor="employer-email" className="mb-1.5 block text-sm font-semibold text-ink">
              Email đăng nhập
            </label>
            <input
              id="employer-email"
              type="email"
              name="email"
              value={email}
              readOnly
              className="input-field w-full bg-surface-muted text-ink-muted cursor-not-allowed"
            />
          </div>
        </div>

        <div className="mt-5">
          <label htmlFor="employer-companyInfo" className="mb-1.5 block text-sm font-semibold text-ink">
            Giới thiệu về doanh nghiệp
          </label>
          <textarea
            id="employer-companyInfo"
            name="companyInfo"
            value={profile.companyInfo || ''}
            onChange={handleChange}
            placeholder="Giới thiệu môi trường làm việc, sản phẩm và văn hóa doanh nghiệp..."
            rows={5}
            className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 transition-colors"
          />
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={loadingSubmit}
            className="rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark transition-colors cursor-pointer disabled:opacity-50"
          >
            {loadingSubmit ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </div>
      </section>
    </form>
  )
}

export default EmployerInfo
