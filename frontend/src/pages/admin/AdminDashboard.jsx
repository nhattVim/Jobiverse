import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  UsersIcon,
  BriefcaseIcon,
  BuildingOffice2Icon,
  FlagIcon,
  EnvelopeIcon,
  ArrowUpRightIcon
} from '@heroicons/react/24/outline'
import apiFetch from '../../services/api'
import { ROUTES } from '../../routes/routePaths'
import { APPROVAL_STATUS_META, badgeClasses, formatRelativeDate, formatSalary } from '../../utils/formatters'

const AdminDashboard = () => {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let ignore = false
    apiFetch('/admin/stats', 'GET')
      .then((res) => {
        if (!ignore) setStats(res)
      })
      .catch(() => {})
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => { ignore = true }
  }, [])

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-surface border border-line" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-72 rounded-2xl bg-surface border border-line" />
          <div className="h-72 rounded-2xl bg-surface border border-line" />
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        Không thể tải dữ liệu thống kê quản trị. Kiểm tra kết nối backend và quyền tài khoản admin.
      </div>
    )
  }

  const kpis = [
    {
      label: 'Tổng tài khoản',
      value: stats.accounts.total,
      sub: `${stats.accounts.student} ứng viên • ${stats.accounts.employer} doanh nghiệp`,
      icon: UsersIcon,
      to: ROUTES.ADMIN_ACCOUNTS,
      accent: 'bg-brand-soft text-brand'
    },
    {
      label: 'Tin tuyển dụng',
      value: stats.projects.total,
      sub: `${stats.projects.open} đang mở • ${stats.projects.pending} chờ duyệt`,
      icon: BriefcaseIcon,
      to: ROUTES.ADMIN_PROJECTS,
      accent: 'bg-emerald-50 text-emerald-700'
    },
    {
      label: 'Doanh nghiệp chờ duyệt',
      value: stats.employers.pendingVerification,
      sub: `${stats.employers.verified} doanh nghiệp đã xác minh`,
      icon: BuildingOffice2Icon,
      to: ROUTES.ADMIN_EMPLOYERS,
      accent: 'bg-amber-50 text-amber-700'
    },
    {
      label: 'Báo cáo & Liên hệ mới',
      value: stats.moderation.pendingReports + stats.moderation.unreadContacts,
      sub: `${stats.moderation.pendingReports} báo cáo • ${stats.moderation.unreadContacts} liên hệ`,
      icon: FlagIcon,
      to: ROUTES.ADMIN_REPORTS,
      accent: 'bg-rose-50 text-rose-600'
    }
  ]

  const funnel = stats.applicationFunnel || {}
  const funnelMax = Math.max(1, funnel.total || 1)
  const funnelRows = [
    { label: 'Chờ duyệt', count: funnel.pending || 0, color: 'bg-amber-500' },
    { label: 'Đang xem xét', count: funnel.reviewing || 0, color: 'bg-blue-500' },
    { label: 'Phỏng vấn', count: funnel.interviewing || 0, color: 'bg-indigo-500' },
    { label: 'Trúng tuyển', count: funnel.accepted || 0, color: 'bg-emerald-500' },
    { label: 'Chưa phù hợp', count: funnel.rejected || 0, color: 'bg-rose-400' }
  ]

  const majorMax = Math.max(1, ...(stats.majorBreakdown || []).map((m) => m.count))

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.label}
              to={item.to}
              className="group rounded-2xl border border-line bg-surface p-5 shadow-xs hover:border-brand/40 hover:shadow-md transition-all"
            >
              <div className="flex items-center justify-between">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.accent}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <ArrowUpRightIcon className="h-4 w-4 text-ink-subtle group-hover:text-brand transition-colors" />
              </div>
              <p className="mt-4 text-xs font-medium text-ink-subtle">{item.label}</p>
              <p className="mt-1 font-display text-3xl font-extrabold text-ink">{item.value}</p>
              <p className="mt-1 text-xs text-ink-muted">{item.sub}</p>
            </Link>
          )
        })}
      </div>

      {/* Analytics Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-6 shadow-xs">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-base font-bold text-ink">Phễu tuyển dụng toàn hệ thống</h2>
              <p className="text-xs text-ink-muted">Tổng {funnel.total || 0} lượt ứng tuyển & mời</p>
            </div>
          </div>
          <div className="space-y-3.5">
            {funnelRows.map((row) => {
              const pct = Math.round((row.count / funnelMax) * 100)
              return (
                <div key={row.label}>
                  <div className="mb-1 flex items-center justify-between text-xs font-semibold">
                    <span className="text-ink-muted">{row.label}</span>
                    <span className="text-ink">{row.count} ({pct}%)</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
                    <div className={`h-full rounded-full ${row.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-6 shadow-xs">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-base font-bold text-ink">Ngành nghề có nhiều tin đăng nhất</h2>
              <p className="text-xs text-ink-muted">Top 6 lĩnh vực đang tuyển dụng sôi động</p>
            </div>
            <Link to={ROUTES.ADMIN_CATEGORIES} className="text-xs font-semibold text-brand hover:underline">
              Quản lý ngành
            </Link>
          </div>
          {!stats.majorBreakdown?.length ? (
            <p className="py-10 text-center text-sm text-ink-muted">Chưa có dữ liệu phân bổ ngành.</p>
          ) : (
            <div className="space-y-3.5">
              {stats.majorBreakdown.map((m) => (
                <div key={m.name}>
                  <div className="mb-1 flex items-center justify-between text-xs font-semibold">
                    <span className="truncate text-ink-muted">{m.name}</span>
                    <span className="text-ink">{m.count} tin</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
                    <div
                      className="h-full rounded-full bg-brand"
                      style={{ width: `${Math.max(8, Math.round((m.count / majorMax) * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold text-ink">Tin tuyển dụng mới nhất</h2>
            <Link to={ROUTES.ADMIN_PROJECTS} className="text-xs font-semibold text-brand hover:underline">
              Xem tất cả
            </Link>
          </div>
          <ul className="divide-y divide-line">
            {(stats.recentProjects || []).map((p) => {
              const appMeta = APPROVAL_STATUS_META[p.approvalStatus || 'approved']
              return (
                <li key={p._id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{p.title}</p>
                    <p className="text-xs text-ink-subtle">
                      {formatSalary(p.salary)} • {p.applicantCount} ứng viên • {formatRelativeDate(p.createdAt)}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeClasses(appMeta.tone)}`}>
                    {appMeta.label}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold text-ink">Tài khoản đăng ký gần đây</h2>
            <Link to={ROUTES.ADMIN_ACCOUNTS} className="text-xs font-semibold text-brand hover:underline">
              Xem tất cả
            </Link>
          </div>
          <ul className="divide-y divide-line">
            {(stats.recentAccounts || []).map((acc) => (
              <li key={acc._id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{acc.email}</p>
                  <p className="text-xs text-ink-subtle">
                    {acc.authProvider} • {formatRelativeDate(acc.createdAt)}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand uppercase">
                  {acc.role}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Quick shortcut bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5">
        <div className="flex items-center gap-3">
          <EnvelopeIcon className="h-6 w-6 text-brand" />
          <div>
            <p className="text-sm font-bold text-ink">
              {stats.moderation.newsletterCount} người đang đăng ký nhận bản tin việc làm
            </p>
            <p className="text-xs text-ink-muted">
              Quản lý danh sách email và gửi thông báo toàn hệ thống cho người dùng.
            </p>
          </div>
        </div>
        <div className="flex gap-2.5">
          <Link
            to={ROUTES.ADMIN_CONTACTS}
            className="rounded-xl border border-line bg-canvas px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-muted"
          >
            Xem liên hệ & bản tin
          </Link>
          <Link
            to={ROUTES.ADMIN_NOTIFICATIONS}
            className="rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
          >
            Gửi thông báo hệ thống
          </Link>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
