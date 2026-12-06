import React, { useState } from 'react'
import { DocumentTextIcon } from '@heroicons/react/24/outline'
import apiFetch from '../services/api'
import { resolveAvatarSrc } from '../utils/avatarUtils'
import { APPLICATION_STATUS_META, badgeClasses } from '../utils/formatters'

const Invited = ({ invitedDetails = [], setInvitedDetails, setPreviewId, setCvType, id, reload, toast }) => {
  const [busyId, setBusyId] = useState(null)

  const handleCancelInvite = async (studentId) => {
    setBusyId(studentId)
    try {
      await apiFetch(`/projects/invited/${id}/${studentId}`, 'DELETE')
      setInvitedDetails((prev) => prev.filter((item) => item.student?._id !== studentId))
      toast?.success('Đã huỷ lời mời ứng viên')
    } catch (err) {
      toast?.error(err.message || 'Không thể huỷ lời mời')
    } finally {
      setBusyId(null)
    }
  }

  const handleReinvite = async (studentId) => {
    setBusyId(studentId)
    try {
      await apiFetch(`/projects/${id}/invite/${studentId}`, 'POST')
      toast?.success('Đã gửi lại lời mời tham gia dự án')
      reload?.()
    } catch (err) {
      toast?.error(err.message || 'Không thể mời lại ứng viên')
    } finally {
      setBusyId(null)
    }
  }

  if (!invitedDetails.length) {
    return (
      <div className="rounded-3xl border border-dashed border-line bg-surface px-6 py-16 text-center">
        <p className="font-display text-lg font-bold text-ink">Chưa có ứng viên nào được mời</p>
        <p className="mt-1 text-sm text-ink-muted">
          Bạn có thể mời các sinh viên phù hợp ở mục &ldquo;Ứng viên phù hợp được đề xuất&rdquo; trong tab Tin tuyển dụng.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {invitedDetails.map((item) => {
        const student = item.student
        if (!student) return null
        const isPendingInvite = item.status === 'invited'
        const statusMeta = APPLICATION_STATUS_META[item.status] || APPLICATION_STATUS_META.invited

        return (
          <div
            key={student._id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5 shadow-xs"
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
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-base font-bold text-ink truncate">{student.name}</p>
                  <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClasses(statusMeta.tone)}`}>
                    {statusMeta.label}
                  </span>
                </div>
                <p className="text-xs text-ink-muted truncate">{student.university}</p>
                <p className="text-xs text-ink-subtle truncate">{student.account?.email}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setPreviewId(item.cv)
                  setCvType(item.cvType || 'CV')
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-3.5 py-2 text-xs font-semibold text-ink hover:bg-surface-muted cursor-pointer"
              >
                <DocumentTextIcon className="h-4 w-4 text-brand" aria-hidden="true" />
                Xem CV
              </button>

              {isPendingInvite ? (
                <button
                  type="button"
                  disabled={busyId === student._id}
                  onClick={() => handleCancelInvite(student._id)}
                  className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer disabled:opacity-50"
                >
                  Huỷ lời mời
                </button>
              ) : (
                <button
                  type="button"
                  disabled={busyId === student._id}
                  onClick={() => handleReinvite(student._id)}
                  className="rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-dark cursor-pointer disabled:opacity-50"
                >
                  Mời lại
                </button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default Invited
