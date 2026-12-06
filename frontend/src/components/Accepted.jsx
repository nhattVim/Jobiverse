import React from 'react'
import { CheckBadgeIcon, DocumentTextIcon } from '@heroicons/react/24/outline'
import { resolveAvatarSrc } from '../utils/avatarUtils'

const Accepted = ({ acceptedDetails = [], setPreviewId, setCvType }) => {
  if (!acceptedDetails.length) {
    return (
      <div className="rounded-3xl border border-dashed border-line bg-surface px-6 py-16 text-center">
        <p className="font-display text-lg font-bold text-ink">Chưa có ứng viên nào được tuyển</p>
        <p className="mt-1 text-sm text-ink-muted">
          Các ứng viên được bạn chấp nhận hoặc đồng ý lời mời tham gia sẽ xuất hiện tại đây.
        </p>
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {acceptedDetails.map((item) => {
        const student = item.student
        if (!student) return null
        return (
          <div
            key={student._id}
            className="flex items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-surface p-5 shadow-xs"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <img
                src={resolveAvatarSrc(student.account?.avatar)}
                onError={(e) => { e.currentTarget.src = '/default-avatar.png' }}
                alt={student.name}
                width={48}
                height={48}
                className="h-12 w-12 shrink-0 rounded-xl border border-line bg-canvas object-cover"
              />
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 font-display text-base font-bold text-ink truncate">
                  <span className="truncate">{student.name}</span>
                  <CheckBadgeIcon className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                </p>
                <p className="text-xs text-ink-muted truncate">{student.university}</p>
                <p className="text-xs text-ink-subtle truncate">{student.account?.email}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setPreviewId(item.cv)
                setCvType(item.cvType || 'CV')
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-brand bg-brand-soft px-3.5 py-2 text-xs font-semibold text-brand hover:bg-brand hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <DocumentTextIcon className="h-4 w-4" aria-hidden="true" />
              Xem CV
            </button>
          </div>
        )
      })}
    </div>
  )
}

export default Accepted
