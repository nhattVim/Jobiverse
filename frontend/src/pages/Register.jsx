import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { AcademicCapIcon, BriefcaseIcon, ArrowLeftIcon, CheckCircleIcon } from '@heroicons/react/24/outline'
import RegisterForm from '../components/RegisterForm'
import Logo2 from '../assets/Logo2.svg'
import { ROUTES } from '../routes/routePaths'

const ROLE_OPTIONS = [
  {
    value: 'student',
    label: 'Ứng viên / Sinh viên',
    desc: 'Tìm dự án thực tế, tạo CV chuyên nghiệp, ứng tuyển và nhận lời mời từ doanh nghiệp.',
    icon: AcademicCapIcon
  },
  {
    value: 'employer',
    label: 'Nhà tuyển dụng / Doanh nghiệp',
    desc: 'Đăng tin dự án, xác minh doanh nghiệp, quản lý quy trình phỏng vấn và mời sinh viên phù hợp.',
    icon: BriefcaseIcon
  }
]

const Register = () => {
  const [selectedType, setSelectedType] = useState('student')
  const [showForm, setShowForm] = useState(false)

  if (showForm) {
    return <RegisterForm role={selectedType} onBack={() => setShowForm(false)} />
  }

  return (
    <div className="min-h-dvh bg-canvas flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-2xl">
        <Link
          to={ROUTES.HOME}
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-brand transition-colors"
        >
          <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
          Quay về trang chủ
        </Link>

        <div className="rounded-3xl border border-line bg-surface p-7 sm:p-10 shadow-sm">
          <img src={Logo2} alt="Jobiverse" width={132} height={34} className="h-8 w-auto mb-5" />
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
            Chọn vai trò tham gia Jobiverse
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-ink-muted">
            Hệ thống sẽ cá nhân hóa bảng điều khiển và tính năng theo nhu cầu của bạn.
          </p>

          <div className="mt-7 grid gap-4 sm:grid-cols-2" role="radiogroup" aria-label="Loại tài khoản">
            {ROLE_OPTIONS.map((opt) => {
              const Icon = opt.icon
              const selected = selectedType === opt.value
              return (
                <label
                  key={opt.value}
                  className={`relative flex flex-col rounded-2xl border-2 p-6 cursor-pointer transition-all ${
                    selected
                      ? 'border-brand bg-brand-soft/60 shadow-sm'
                      : 'border-line bg-canvas/60 hover:border-brand/40'
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={opt.value}
                    checked={selected}
                    onChange={() => setSelectedType(opt.value)}
                    className="sr-only"
                  />
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                        selected ? 'bg-brand text-white' : 'bg-surface text-brand border border-line'
                      }`}
                    >
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    {selected && <CheckCircleIcon className="h-6 w-6 text-brand" aria-hidden="true" />}
                  </div>
                  <h2 className="mt-4 font-display text-lg font-bold text-ink">{opt.label}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{opt.desc}</p>
                </label>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowForm(true)}
            disabled={!selectedType}
            className="mt-7 h-12 w-full rounded-xl bg-brand font-semibold text-white hover:bg-brand-dark transition-colors cursor-pointer disabled:opacity-50"
          >
            {selectedType === 'employer'
              ? 'Tiếp tục với tư cách Nhà tuyển dụng'
              : 'Tiếp tục với tư cách Ứng viên'}
          </button>

          <p className="mt-5 text-center text-sm text-ink-muted">
            Bạn đã có tài khoản?{' '}
            <Link to={ROUTES.LOGIN} className="font-semibold text-brand hover:underline">
              Đăng nhập
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Register
