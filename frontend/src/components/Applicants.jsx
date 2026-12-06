import React, { useState } from 'react'
import {
  CalendarDaysIcon,
  CheckIcon,
  DocumentTextIcon,
  XMarkIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline'
import ConfirmDialog from './ConfirmDialog'
import { resolveAvatarSrc } from '../utils/avatarUtils'
import { APPLICATION_STATUS_META, badgeClasses } from '../utils/formatters'
import { formatDateTime } from '../utils/dateTimeUtils'

const Applicants = ({ applicantDetails = [], setPreviewId, setCvType, handleApplyClick }) => {
  const [interviewTarget, setInterviewTarget] = useState(null)
  const [interviewDate, setInterviewDate] = useState('')
  const [interviewLocation, setInterviewLocation] = useState('')
  const [employerNote, setEmployerNote] = useState('')

  const [rejectTarget, setRejectTarget] = useState(null)
  const [rejectNote, setRejectNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submitInterview = async () => {
    if (!interviewTarget) return
    setSubmitting(true)
    try {
      await handleApplyClick(interviewTarget.student._id, 'interviewing', {
        interviewDate: interviewDate || undefined,
        interviewLocation: interviewLocation.trim(),
        employerNote: employerNote.trim()
      })
      setInterviewTarget(null)
      setInterviewDate('')
      setInterviewLocation('')
      setEmployerNote('')
    } finally {
      setSubmitting(false)
    }
  }

  const submitReject = async () => {
    if (!rejectTarget) return
    setSubmitting(true)
    try {
      await handleApplyClick(rejectTarget.student._id, 'reject', {
        employerNote: rejectNote.trim()
      })
      setRejectTarget(null)
      setRejectNote('')
    } finally {
      setSubmitting(false)
    }
  }

  if (!applicantDetails.length) {
    return (
      <div className="rounded-3xl border border-dashed border-line bg-surface px-6 py-16 text-center">
        <p className="font-display text-lg font-bold text-ink">Chưa có ứng viên đang chờ xử lý</p>
        <p className="mt-1 text-sm text-ink-muted">
          Khi sinh viên nộp hồ sơ ứng tuyển, danh sách sẽ hiển thị tại đây để bạn duyệt và đặt lịch phỏng vấn.
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-4">
        {applicantDetails.map((item) => {
          const student = item.student
          if (!student) return null
          const statusMeta = APPLICATION_STATUS_META[item.status] || APPLICATION_STATUS_META.pending

          return (
            <div
              key={student._id}
              className="rounded-2xl border border-line bg-surface p-5 sm:p-6 shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0">
                  <img
                    src={resolveAvatarSrc(student.account?.avatar)}
                    onError={(e) => { e.currentTarget.src = '/default-avatar.png' }}
                    alt={student.name}
                    width={52}
                    height={52}
                    className="h-13 w-13 shrink-0 rounded-2xl border border-line bg-canvas object-cover"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base sm:text-lg font-bold text-ink">
                        {student.name}
                      </h3>
                      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClasses(statusMeta.tone)}`}>
                        {statusMeta.label}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-ink-muted">
                      {student.university} {student.mssv ? `• MSSV: ${student.mssv}` : ''}
                    </p>
                    <p className="text-xs text-ink-subtle mt-0.5">
                      {student.account?.email} • Nộp lúc: {formatDateTime(item.appliedAt)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setPreviewId(item.cv)
                    setCvType(item.cvType || 'CV')
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-brand bg-brand-soft px-4 py-2 text-xs sm:text-sm font-semibold text-brand hover:bg-brand hover:text-white transition-colors cursor-pointer shrink-0"
                >
                  <DocumentTextIcon className="h-4 w-4" aria-hidden="true" />
                  Xem CV
                </button>
              </div>

              {item.coverLetter && (
                <div className="rounded-xl border border-line bg-canvas p-3.5 text-sm text-ink-muted">
                  <p className="mb-1 flex items-center gap-1.5 text-xs font-bold text-ink">
                    <ChatBubbleLeftRightIcon className="h-4 w-4 text-brand" aria-hidden="true" />
                    Thư giới thiệu từ ứng viên
                  </p>
                  <p className="whitespace-pre-line leading-relaxed">{item.coverLetter}</p>
                </div>
              )}

              {item.status === 'interviewing' && (item.interviewDate || item.interviewLocation) && (
                <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs sm:text-sm text-indigo-900">
                  <strong>Lịch phỏng vấn đã hẹn:</strong>{' '}
                  {item.interviewDate ? formatDateTime(item.interviewDate) : 'Chưa ấn định giờ'}
                  {item.interviewLocation ? ` • Tại / Link: ${item.interviewLocation}` : ''}
                  {item.employerNote ? ` • Ghi chú: ${item.employerNote}` : ''}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-line pt-4">
                {item.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => handleApplyClick(student._id, 'reviewing')}
                    className="rounded-xl border border-line bg-canvas px-3.5 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-surface-muted transition-colors cursor-pointer"
                  >
                    Đánh dấu đang xem
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setInterviewTarget(item)
                    setInterviewLocation(item.interviewLocation || '')
                    setEmployerNote(item.employerNote || '')
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors cursor-pointer"
                >
                  <CalendarDaysIcon className="h-4 w-4" aria-hidden="true" />
                  Mời phỏng vấn
                </button>

                <button
                  type="button"
                  onClick={() => handleApplyClick(student._id, 'accept')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700 transition-colors cursor-pointer"
                >
                  <CheckIcon className="h-4 w-4" aria-hidden="true" />
                  Chấp nhận
                </button>

                <button
                  type="button"
                  onClick={() => setRejectTarget(item)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs sm:text-sm font-semibold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
                >
                  <XMarkIcon className="h-4 w-4" aria-hidden="true" />
                  Từ chối
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Interview Schedule Dialog */}
      <ConfirmDialog
        open={Boolean(interviewTarget)}
        title={`Hẹn phỏng vấn: ${interviewTarget?.student?.name || ''}`}
        description="Ứng viên sẽ nhận thông báo kèm thời gian và địa điểm/link phỏng vấn."
        confirmLabel="Gửi lịch phỏng vấn"
        variant="primary"
        loading={submitting}
        onConfirm={submitInterview}
        onClose={() => setInterviewTarget(null)}
      >
        <div className="space-y-3">
          <div>
            <label htmlFor="iv-date" className="mb-1 block text-xs font-semibold text-ink">
              Thời gian phỏng vấn
            </label>
            <input
              id="iv-date"
              type="datetime-local"
              value={interviewDate}
              onChange={(e) => setInterviewDate(e.target.value)}
              className="input-field input-field-focus w-full"
            />
          </div>
          <div>
            <label htmlFor="iv-loc" className="mb-1 block text-xs font-semibold text-ink">
              Link họp Online hoặc Địa chỉ văn phòng
            </label>
            <input
              id="iv-loc"
              type="text"
              value={interviewLocation}
              onChange={(e) => setInterviewLocation(e.target.value)}
              placeholder="VD: Google Meet https://meet.google.com/..."
              className="input-field input-field-focus w-full"
            />
          </div>
          <div>
            <label htmlFor="iv-note" className="mb-1 block text-xs font-semibold text-ink">
              Ghi chú chuẩn bị (tùy chọn)
            </label>
            <textarea
              id="iv-note"
              rows={2}
              value={employerNote}
              onChange={(e) => setEmployerNote(e.target.value)}
              placeholder="VD: Mang theo portfolio hoặc demo dự án gần nhất"
              className="w-full rounded-xl border border-line bg-surface p-3 text-sm focus:border-brand focus:outline-none"
            />
          </div>
        </div>
      </ConfirmDialog>

      {/* Reject Dialog */}
      <ConfirmDialog
        open={Boolean(rejectTarget)}
        title={`Từ chối hồ sơ: ${rejectTarget?.student?.name || ''}`}
        description="Bạn có thể gửi kèm nhận xét ngắn gọn để ứng viên cải thiện cho cơ hội sau."
        confirmLabel="Xác nhận từ chối"
        variant="danger"
        loading={submitting}
        onConfirm={submitReject}
        onClose={() => setRejectTarget(null)}
      >
        <textarea
          rows={3}
          value={rejectNote}
          onChange={(e) => setRejectNote(e.target.value)}
          placeholder="Nhận xét / lý do (không bắt buộc)..."
          className="w-full rounded-xl border border-line bg-surface p-3 text-sm focus:border-brand focus:outline-none"
        />
      </ConfirmDialog>
    </>
  )
}

export default Applicants
