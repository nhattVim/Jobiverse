import React, { useEffect, useState, useCallback } from 'react'
import { toast } from 'react-toastify'
import { PlusIcon, PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline'
import apiFetch from '../../services/api'
import ConfirmDialog from '../../components/ConfirmDialog'

const AdminCategories = () => {
  const [majors, setMajors] = useState([])
  const [specs, setSpecs] = useState([])
  const [selectedMajorId, setSelectedMajorId] = useState('')
  const [loading, setLoading] = useState(true)

  const [majorModal, setMajorModal] = useState(null) // { mode: 'create'|'edit', id?, name, description }
  const [specModal, setSpecModal] = useState(null) // { mode: 'create'|'edit', id?, name, description, major }
  const [deleteTarget, setDeleteTarget] = useState(null) // { type: 'major'|'spec', item }
  const [busy, setBusy] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [mData, sData] = await Promise.all([
        apiFetch('/majors', 'GET'),
        apiFetch('/specs', 'GET')
      ])
      const mList = Array.isArray(mData) ? mData : []
      setMajors(mList)
      setSpecs(Array.isArray(sData) ? sData : [])
      setSelectedMajorId((prev) => prev || mList[0]?._id || '')
    } catch (err) {
      toast.error('Lỗi tải danh mục: ' + err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const saveMajor = async () => {
    if (!majorModal?.name?.trim()) return toast.error('Tên ngành không được để trống')
    setBusy(true)
    try {
      if (majorModal.mode === 'edit') {
        await apiFetch(`/admin/majors/${majorModal.id}`, 'PUT', {
          name: majorModal.name,
          description: majorModal.description
        })
        toast.success('Đã cập nhật ngành')
      } else {
        await apiFetch('/admin/majors', 'POST', {
          name: majorModal.name,
          description: majorModal.description
        })
        toast.success('Đã thêm ngành mới')
      }
      setMajorModal(null)
      loadData()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  const saveSpec = async () => {
    if (!specModal?.name?.trim() || !specModal?.major) {
      return toast.error('Vui lòng nhập tên chuyên ngành và chọn ngành cha')
    }
    setBusy(true)
    try {
      if (specModal.mode === 'edit') {
        await apiFetch(`/admin/specs/${specModal.id}`, 'PUT', {
          name: specModal.name,
          description: specModal.description,
          major: specModal.major
        })
        toast.success('Đã cập nhật chuyên ngành')
      } else {
        await apiFetch('/admin/specs', 'POST', {
          name: specModal.name,
          description: specModal.description,
          major: specModal.major
        })
        toast.success('Đã thêm chuyên ngành mới')
      }
      setSpecModal(null)
      loadData()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setBusy(true)
    try {
      const path = deleteTarget.type === 'major'
        ? `/admin/majors/${deleteTarget.item._id}`
        : `/admin/specs/${deleteTarget.item._id}`
      await apiFetch(path, 'DELETE')
      toast.success('Đã xoá thành công')
      setDeleteTarget(null)
      loadData()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  const visibleSpecs = selectedMajorId
    ? specs.filter((s) => s.major === selectedMajorId || s.major?._id === selectedMajorId)
    : specs

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      {/* Majors Pane */}
      <section className="lg:col-span-5 rounded-2xl border border-line bg-surface p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-line pb-3.5">
          <div>
            <h2 className="font-display text-base font-bold text-ink">Ngành học ({majors.length})</h2>
            <p className="text-xs text-ink-muted">Chọn ngành để xem chuyên ngành tương ứng</p>
          </div>
          <button
            type="button"
            onClick={() => setMajorModal({ mode: 'create', name: '', description: '' })}
            className="inline-flex items-center gap-1 rounded-xl bg-brand px-3 py-2 text-xs font-semibold text-white hover:bg-brand-dark cursor-pointer"
          >
            <PlusIcon className="h-4 w-4" />
            Thêm ngành
          </button>
        </div>

        {loading ? (
          <div className="h-40 rounded-xl bg-canvas animate-pulse" />
        ) : (
          <ul className="space-y-2">
            {majors.map((m) => {
              const active = m._id === selectedMajorId
              const count = specs.filter((s) => s.major === m._id || s.major?._id === m._id).length
              return (
                <li
                  key={m._id}
                  className={`flex items-center justify-between gap-2 rounded-xl border p-3 transition-colors ${
                    active ? 'border-brand bg-brand-soft/60' : 'border-line bg-canvas hover:border-brand/30'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedMajorId(m._id)}
                    className="flex-1 text-left min-w-0 cursor-pointer"
                  >
                    <p className="font-semibold text-sm text-ink truncate">{m.name}</p>
                    <p className="text-xs text-ink-subtle">{count} chuyên ngành</p>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setMajorModal({ mode: 'edit', id: m._id, name: m.name, description: m.description || '' })}
                      aria-label="Sửa ngành"
                      className="rounded-lg p-1.5 text-ink-muted hover:bg-surface hover:text-brand cursor-pointer"
                    >
                      <PencilSquareIcon className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget({ type: 'major', item: m })}
                      aria-label="Xoá ngành"
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {/* Specializations Pane */}
      <section className="lg:col-span-7 rounded-2xl border border-line bg-surface p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-line pb-3.5">
          <div>
            <h2 className="font-display text-base font-bold text-ink">
              Chuyên ngành ({visibleSpecs.length})
            </h2>
            <p className="text-xs text-ink-muted">
              Thuộc: {majors.find((m) => m._id === selectedMajorId)?.name || 'Tất cả ngành'}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setSpecModal({
                mode: 'create',
                name: '',
                description: '',
                major: selectedMajorId || majors[0]?._id || ''
              })
            }
            className="inline-flex items-center gap-1 rounded-xl bg-brand px-3 py-2 text-xs font-semibold text-white hover:bg-brand-dark cursor-pointer"
          >
            <PlusIcon className="h-4 w-4" />
            Thêm chuyên ngành
          </button>
        </div>

        {visibleSpecs.length === 0 ? (
          <p className="py-12 text-center text-sm text-ink-muted">Chưa có chuyên ngành nào trong ngành này.</p>
        ) : (
          <div className="space-y-2.5">
            {visibleSpecs.map((s) => (
              <div
                key={s._id}
                className="flex items-center justify-between gap-3 rounded-xl border border-line bg-canvas p-3.5"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-ink">{s.name}</p>
                  {s.description && <p className="text-xs text-ink-muted mt-0.5">{s.description}</p>}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setSpecModal({
                        mode: 'edit',
                        id: s._id,
                        name: s.name,
                        description: s.description || '',
                        major: typeof s.major === 'object' ? s.major._id : s.major
                      })
                    }
                    aria-label="Sửa chuyên ngành"
                    className="rounded-lg p-1.5 text-ink-muted hover:bg-surface hover:text-brand cursor-pointer"
                  >
                    <PencilSquareIcon className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ type: 'spec', item: s })}
                    aria-label="Xoá chuyên ngành"
                    className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Major Modal */}
      <ConfirmDialog
        open={Boolean(majorModal)}
        title={majorModal?.mode === 'edit' ? 'Chỉnh sửa ngành' : 'Thêm ngành mới'}
        confirmLabel="Lưu ngành"
        variant="primary"
        loading={busy}
        onConfirm={saveMajor}
        onClose={() => setMajorModal(null)}
      >
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Tên ngành *"
            value={majorModal?.name || ''}
            onChange={(e) => setMajorModal((prev) => ({ ...prev, name: e.target.value }))}
            className="input-field input-field-focus w-full"
          />
          <textarea
            rows={3}
            placeholder="Mô tả ngắn (tùy chọn)"
            value={majorModal?.description || ''}
            onChange={(e) => setMajorModal((prev) => ({ ...prev, description: e.target.value }))}
            className="w-full rounded-xl border border-line bg-surface p-3 text-sm focus:border-brand focus:outline-none"
          />
        </div>
      </ConfirmDialog>

      {/* Spec Modal */}
      <ConfirmDialog
        open={Boolean(specModal)}
        title={specModal?.mode === 'edit' ? 'Chỉnh sửa chuyên ngành' : 'Thêm chuyên ngành mới'}
        confirmLabel="Lưu chuyên ngành"
        variant="primary"
        loading={busy}
        onConfirm={saveSpec}
        onClose={() => setSpecModal(null)}
      >
        <div className="space-y-3">
          <select
            value={specModal?.major || ''}
            onChange={(e) => setSpecModal((prev) => ({ ...prev, major: e.target.value }))}
            className="input-field input-field-focus w-full"
          >
            <option value="">-- Chọn ngành --</option>
            {majors.map((m) => (
              <option key={m._id} value={m._id}>{m.name}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Tên chuyên ngành *"
            value={specModal?.name || ''}
            onChange={(e) => setSpecModal((prev) => ({ ...prev, name: e.target.value }))}
            className="input-field input-field-focus w-full"
          />
          <textarea
            rows={3}
            placeholder="Mô tả ngắn (tùy chọn)"
            value={specModal?.description || ''}
            onChange={(e) => setSpecModal((prev) => ({ ...prev, description: e.target.value }))}
            className="w-full rounded-xl border border-line bg-surface p-3 text-sm focus:border-brand focus:outline-none"
          />
        </div>
      </ConfirmDialog>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Xoá ${deleteTarget?.type === 'major' ? 'ngành' : 'chuyên ngành'} "${deleteTarget?.item?.name}"?`}
        description={
          deleteTarget?.type === 'major'
            ? 'Tất cả chuyên ngành trực thuộc ngành này cũng sẽ bị xoá.'
            : 'Hành động này không thể hoàn tác.'
        }
        confirmLabel="Xoá"
        variant="danger"
        loading={busy}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}

export default AdminCategories
