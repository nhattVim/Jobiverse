export function formatSalary(salary) {
  if (salary === null || salary === undefined || salary === '' || Number(salary) === 0) {
    return 'Thỏa thuận'
  }
  const num = Number(salary)
  if (Number.isNaN(num)) return String(salary)
  if (num >= 1000000) {
    const millions = num / 1000000
    return `${Number.isInteger(millions) ? millions : millions.toFixed(1)} triệu đ`
  }
  return `${num.toLocaleString('vi-VN')} đ`
}

export function formatRelativeDate(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return ''
  const diffMs = Date.now() - date.getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'Vừa xong'
  if (mins < 60) return `${mins} phút trước`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} giờ trước`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} ngày trước`
  return date.toLocaleDateString('vi-VN')
}

export const APPLICATION_STATUS_META = {
  pending: { label: 'Chờ duyệt', tone: 'amber' },
  reviewing: { label: 'Đang xem xét', tone: 'blue' },
  interviewing: { label: 'Mời phỏng vấn', tone: 'indigo' },
  accepted: { label: 'Đã trúng tuyển', tone: 'emerald' },
  rejected: { label: 'Chưa phù hợp', tone: 'rose' },
  invited: { label: 'Được mời tham gia', tone: 'violet' },
  declinedInvitation: { label: 'Đã từ chối lời mời', tone: 'slate' }
}

export const PROJECT_STATUS_META = {
  open: { label: 'Đang tuyển', tone: 'emerald' },
  'in-progress': { label: 'Đang thực hiện', tone: 'amber' },
  closed: { label: 'Đã đóng', tone: 'slate' }
}

export const APPROVAL_STATUS_META = {
  pending: { label: 'Chờ duyệt', tone: 'amber' },
  approved: { label: 'Đã duyệt', tone: 'emerald' },
  rejected: { label: 'Từ chối', tone: 'rose' }
}

export const WORK_TYPE_LABELS = {
  online: 'Làm việc Online',
  offline: 'Tại văn phòng'
}

export const REPORT_REASON_LABELS = {
  scam: 'Dấu hiệu lừa đảo / thu phí bất hợp pháp',
  inappropriate: 'Nội dung không phù hợp / vi phạm',
  misleading: 'Thông tin lương / mô tả sai lệch',
  duplicate: 'Tin đăng trùng lặp',
  spam: 'Spam / quảng cáo',
  other: 'Lý do khác'
}

export function badgeClasses(tone) {
  switch (tone) {
    case 'emerald': return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    case 'amber': return 'bg-amber-50 text-amber-800 border-amber-200'
    case 'blue': return 'bg-blue-50 text-blue-700 border-blue-200'
    case 'indigo': return 'bg-indigo-50 text-indigo-700 border-indigo-200'
    case 'rose': return 'bg-rose-50 text-rose-700 border-rose-200'
    case 'violet': return 'bg-violet-50 text-violet-700 border-violet-200'
    default: return 'bg-slate-100 text-slate-700 border-slate-200'
  }
}
