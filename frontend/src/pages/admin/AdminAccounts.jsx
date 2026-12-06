import React, { useEffect, useState, useCallback } from 'react'
import { toast } from 'react-toastify'
import {
  MagnifyingGlassIcon,
  PlusIcon,
  LockClosedIcon,
  LockOpenIcon,
  TrashIcon
} from '@heroicons/react/24/outline'
import apiFetch from '../../services/api'
import ConfirmDialog from '../../components/ConfirmDialog'
import Pagination from '../../components/Pagination'

const AdminAccounts = () => {
  const [accounts, setAccounts] = useState([])
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)

  const [createOpen, setCreateOpen] = useState(false)
  const [newAcc, setNewAcc] = useState({ email: '', phoneNumber: '', password: '', role: 'student' })
  const [lockTarget, setLockTarget] = useState(null)
  const [lockReason, setLockReason] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [busy, setBusy] = useState(false)

  const loadAccounts = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '12',
        role: roleFilter,
        status: statusFilter
      })
      if (search.trim()) params.set('search', search.trim())
      const res = await apiFetch(`/admin/accounts?${params.toString()}`, 'GET')
      setAccounts(res?.data || [])
      setPagination(res?.pagination || { page: 1, totalPages: 1, total: 0 })
    } catch (err) {
      toast.error('Lỗi tải tài khoản: ' + err.message)
    } finally {
      setLoading(false)
    }
  }, [page, roleFilter, statusFilter, search])

  useEffect(() => {
    const t = setTimeout(loadAccounts, 250)
    return () => clearTimeout(t)
  }, [loadAccounts])

  const handleRoleChange = async (id, role) => {
    try {
      await apiFetch(`/admin/accounts/${id}/role`, 'PUT', { role })
      setAccounts((prev) => prev.map((a) => (a._id === id ? { ...a, role } : a)))
      toast.success('Đã cập nhật vai trò')
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleConfirmLock = async () => {
    if (!lockTarget) return
    setBusy(true)
    const willLock = !lockTarget.deleted
    try {
      await apiFetch(`/admin/accounts/${lockTarget._id}/lock`, 'PUT', {
        locked: willLock,
        reason: lockReason.trim()
      })
      toast.success(willLock ? 'Đã khoá tài khoản' : 'Đã mở khoá tài khoản')
      setLockTarget(null)
      setLockReason('')
      loadAccounts()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleCreateAccount = async () => {
    if (!newAcc.email.trim() || !newAcc.password) {
      return toast.error('Vui lòng nhập email và mật khẩu')
    }
    setBusy(true)
    try {
      await apiFetch('/admin/accounts', 'POST', newAcc)
      toast.success('Tạo tài khoản mới thành công')
      setCreateOpen(false)
      setNewAcc({ email: '', phoneNumber: '', password: '', role: 'student' })
      loadAccounts()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleForceDelete = async () => {
    if (!deleteTarget) return
    setBusy(true)
    try {
      await apiFetch(`/admin/accounts/${deleteTarget._id}`, 'DELETE')
      toast.success('Đã xoá vĩnh viễn tài khoản')
      setDeleteTarget(null)
      loadAccounts()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-xs">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input
              type="search"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              placeholder="Tìm theo email hoặc SĐT..."
              className="h-10 w-full rounded-xl border border-line bg-canvas pl-9 pr-3 text-sm focus:border-brand focus:outline-none"
            />
          </div>

          <select
            aria-label="Lọc vai trò"
            value={roleFilter}
            onChange={(e) => { setRoleFilter(e.target.value); setPage(1) }}
            className="h-10 rounded-xl border border-line bg-canvas px-3 text-sm font-medium cursor-pointer"
          >
            <option value="all">Tất cả vai trò</option>
            <option value="student">Ứng viên</option>
            <option value="employer">Nhà tuyển dụng</option>
            <option value="admin">Quản trị viên</option>
          </select>

          <select
            aria-label="Lọc trạng thái"
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
            className="h-10 rounded-xl border border-line bg-canvas px-3 text-sm font-medium cursor-pointer"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="active">Đang hoạt động</option>
            <option value="locked">Đã khoá</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-dark cursor-pointer shrink-0"
        >
          <PlusIcon className="h-4 w-4" />
          Thêm tài khoản
        </button>
      </div>

      {/* Responsive Container-Queried Table */}
      <div className="rounded-2xl border border-line bg-surface shadow-xs overflow-hidden">
        <div
          tabIndex={0}
          role="region"
          aria-label="Danh sách tài khoản người dùng"
          className="responsive-table-wrapper"
        >
          <table className="responsive-table responsive-table-stack text-sm">
            <thead className="bg-surface-muted text-left text-xs font-bold uppercase text-ink-subtle">
              <tr>
                <th className="px-4 py-3.5">Người dùng</th>
                <th className="px-4 py-3.5">Vai trò</th>
                <th className="px-4 py-3.5">Nguồn</th>
                <th className="px-4 py-3.5">Trạng thái</th>
                <th className="px-4 py-3.5">Ngày tạo</th>
                <th className="px-4 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-ink-muted">
                    Đang tải danh sách tài khoản...
                  </td>
                </tr>
              ) : accounts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-ink-muted">
                    Không tìm thấy tài khoản nào phù hợp.
                  </td>
                </tr>
              ) : (
                accounts.map((acc) => (
                  <tr key={acc._id} className="hover:bg-canvas/70 transition-colors">
                    <td data-label="Người dùng" className="px-4 py-3.5">
                      <div className="text-left">
                        <p className="font-semibold text-ink">{acc.displayName}</p>
                        <p className="text-xs text-ink-muted">{acc.email}</p>
                        {acc.phoneNumber && <p className="text-xs text-ink-subtle">{acc.phoneNumber}</p>}
                      </div>
                    </td>
                    <td data-label="Vai trò" className="px-4 py-3.5">
                      <select
                        aria-label={`Vai trò của ${acc.email}`}
                        value={acc.role}
                        onChange={(e) => handleRoleChange(acc._id, e.target.value)}
                        className="rounded-lg border border-line bg-canvas px-2.5 py-1 text-xs font-semibold text-ink cursor-pointer"
                      >
                        <option value="student">Ứng viên</option>
                        <option value="employer">Nhà tuyển dụng</option>
                        <option value="admin">Quản trị viên</option>
                      </select>
                    </td>
                    <td data-label="Nguồn" className="px-4 py-3.5 uppercase text-xs font-medium text-ink-muted">
                      {acc.authProvider}
                    </td>
                    <td data-label="Trạng thái" className="px-4 py-3.5">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          acc.deleted
                            ? 'border-rose-200 bg-rose-50 text-rose-700'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {acc.deleted ? 'Đã khoá' : 'Hoạt động'}
                      </span>
                    </td>
                    <td data-label="Ngày tạo" className="px-4 py-3.5 text-xs text-ink-subtle">
                      {acc.createdAt ? new Date(acc.createdAt).toLocaleDateString('vi-VN') : '—'}
                    </td>
                    <td data-label="Thao tác" className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setLockTarget(acc)
                            setLockReason(acc.lockReason || '')
                          }}
                          title={acc.deleted ? 'Mở khoá tài khoản' : 'Khoá tài khoản'}
                          className={`rounded-lg p-2 transition-colors cursor-pointer ${
                            acc.deleted
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                          }`}
                        >
                          {acc.deleted ? <LockOpenIcon className="h-4 w-4" /> : <LockClosedIcon className="h-4 w-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(acc)}
                          title="Xoá vĩnh viễn"
                          className="rounded-lg bg-rose-50 p-2 text-rose-600 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex justify-center">
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </div>
      )}

      {/* Create Account Dialog */}
      <ConfirmDialog
        open={createOpen}
        title="Tạo tài khoản mới"
        confirmLabel="Tạo tài khoản"
        variant="primary"
        loading={busy}
        onConfirm={handleCreateAccount}
        onClose={() => setCreateOpen(false)}
      >
        <div className="space-y-3">
          <input
            type="email"
            placeholder="Email *"
            value={newAcc.email}
            onChange={(e) => setNewAcc({ ...newAcc, email: e.target.value })}
            className="input-field input-field-focus w-full"
          />
          <input
            type="tel"
            placeholder="Số điện thoại"
            value={newAcc.phoneNumber}
            onChange={(e) => setNewAcc({ ...newAcc, phoneNumber: e.target.value })}
            className="input-field input-field-focus w-full"
          />
          <input
            type="password"
            placeholder="Mật khẩu *"
            value={newAcc.password}
            onChange={(e) => setNewAcc({ ...newAcc, password: e.target.value })}
            className="input-field input-field-focus w-full"
          />
          <select
            value={newAcc.role}
            onChange={(e) => setNewAcc({ ...newAcc, role: e.target.value })}
            className="input-field input-field-focus w-full"
          >
            <option value="student">Ứng viên / Sinh viên</option>
            <option value="employer">Nhà tuyển dụng</option>
            <option value="admin">Quản trị viên</option>
          </select>
        </div>
      </ConfirmDialog>

      {/* Lock / Unlock Dialog */}
      <ConfirmDialog
        open={Boolean(lockTarget)}
        title={lockTarget?.deleted ? 'Mở khoá tài khoản?' : 'Khoá tài khoản này?'}
        description={
          lockTarget?.deleted
            ? `Khôi phục quyền đăng nhập cho ${lockTarget?.email}.`
            : `Tài khoản ${lockTarget?.email} sẽ không thể đăng nhập hay sử dụng hệ thống.`
        }
        confirmLabel={lockTarget?.deleted ? 'Mở khoá' : 'Khoá tài khoản'}
        variant={lockTarget?.deleted ? 'success' : 'danger'}
        loading={busy}
        onConfirm={handleConfirmLock}
        onClose={() => setLockTarget(null)}
      >
        {!lockTarget?.deleted && (
          <input
            type="text"
            placeholder="Lý do khoá (hiển thị khi người dùng đăng nhập)..."
            value={lockReason}
            onChange={(e) => setLockReason(e.target.value)}
            className="input-field input-field-focus w-full"
          />
        )}
      </ConfirmDialog>

      {/* Delete Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xoá vĩnh viễn tài khoản?"
        description={`Tài khoản ${deleteTarget?.email} sẽ bị xoá hoàn toàn khỏi cơ sở dữ liệu.`}
        confirmLabel="Xoá vĩnh viễn"
        variant="danger"
        loading={busy}
        onConfirm={handleForceDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}

export default AdminAccounts
