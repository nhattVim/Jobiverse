import React, { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  PencilSquareIcon,
  TrashIcon,
  ArrowDownTrayIcon,
  DocumentTextIcon,
  ArrowUpTrayIcon,
  PlusIcon,
  StarIcon,
  EyeIcon
} from '@heroicons/react/24/outline'
import { StarIcon as StarSolidIcon } from '@heroicons/react/24/solid'
import Sidebar from '../components/Sidebar'
import BannerText from '../components/BannerText'
import PdfModal from '../components/PdfModal'
import CVPreviewModal from '../components/CVPreviewModal'
import ConfirmDialog from '../components/ConfirmDialog'
import apiFetch from '../services/api'

const CVSection = ({
  title,
  subtitle,
  cvList,
  loading,
  onCreate,
  onDelete,
  onSetDefault,
  cvDefault,
  type,
  onPreview
}) => {
  const navigate = useNavigate()

  return (
    <section className="rounded-3xl border border-line bg-surface p-5 sm:p-6 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand shrink-0">
            <DocumentTextIcon className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
            <p className="text-xs text-ink-muted">{subtitle}</p>
          </div>
        </div>
        {onCreate && (
          <button
            type="button"
            onClick={onCreate}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark transition-colors cursor-pointer shrink-0"
          >
            {type === 'CVUpload' ? (
              <>
                <ArrowUpTrayIcon className="h-4 w-4" aria-hidden="true" />
                Tải CV lên
              </>
            ) : (
              <>
                <PlusIcon className="h-4 w-4" aria-hidden="true" />
                Tạo CV mới
              </>
            )}
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          <div className="h-20 rounded-2xl bg-canvas animate-pulse" />
        </div>
      ) : cvList.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-canvas px-4 py-10 text-center text-sm text-ink-muted">
          Bạn chưa có CV nào trong mục này.
        </div>
      ) : (
        <div className="space-y-3">
          {cvList.map((cv) => {
            const isDefault = cvDefault?.cv?._id === cv._id && cvDefault?.type === type
            return (
              <div
                key={cv._id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-line bg-canvas p-4 hover:border-brand/40 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onPreview(cv._id)}
                      className="font-display text-base font-bold text-ink hover:text-brand text-left cursor-pointer truncate"
                    >
                      {cv.title || 'Chưa đặt tên'}
                    </button>
                    {isDefault && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        <StarSolidIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        Mặc định
                      </span>
                    )}
                  </div>
                  {cv.desiredPosition && (
                    <p className="mt-0.5 text-xs text-ink-muted">{cv.desiredPosition}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {!isDefault && (
                    <button
                      type="button"
                      onClick={() => onSetDefault(cv._id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink hover:border-brand hover:text-brand transition-colors cursor-pointer"
                    >
                      <StarIcon className="h-4 w-4" aria-hidden="true" />
                      Đặt mặc định
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onPreview(cv._id)}
                    aria-label="Xem trước CV"
                    className="rounded-xl border border-line bg-surface p-2 text-ink-muted hover:text-brand transition-colors cursor-pointer"
                  >
                    <EyeIcon className="h-4 w-4" />
                  </button>

                  {type === 'CV' && (
                    <button
                      type="button"
                      onClick={() => navigate(`/cv/${cv._id}`)}
                      aria-label="Chỉnh sửa CV"
                      className="rounded-xl bg-brand-soft p-2 text-brand hover:bg-brand hover:text-white transition-colors cursor-pointer"
                    >
                      <PencilSquareIcon className="h-4 w-4" />
                    </button>
                  )}

                  {type === 'CVUpload' && (
                    <a
                      href={`${import.meta.env.VITE_API_URL}/cv/uploads/${cv._id}`}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Tải xuống CV"
                      className="rounded-xl bg-brand-soft p-2 text-brand hover:bg-brand hover:text-white transition-colors"
                    >
                      <ArrowDownTrayIcon className="h-4 w-4" />
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => onDelete(cv)}
                    aria-label="Xoá CV"
                    className="rounded-xl bg-rose-50 p-2 text-rose-600 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

const CVManager = () => {
  const [cvList, setCvList] = useState([])
  const [cvUploads, setCvUploads] = useState([])
  const [cvUploadLoading, setCvUploadLoading] = useState(true)
  const [loading, setLoading] = useState(true)
  const [previewId, setPreviewId] = useState(null)
  const [cvType, setCvType] = useState('')
  const [cvDefault, setCvDefault] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const navigate = useNavigate()

  const loadData = useCallback(async () => {
    try {
      const [created, uploads] = await Promise.all([
        apiFetch('/cv/my', 'GET').catch(() => []),
        apiFetch('/cv/my/uploads', 'GET').catch(() => [])
      ])
      setCvList(Array.isArray(created) ? created : [])
      setCvUploads(Array.isArray(uploads) ? uploads : [])
    } finally {
      setLoading(false)
      setCvUploadLoading(false)
    }
  }, [])

  const loadDefaultCv = useCallback(async () => {
    try {
      const response = await apiFetch('/cv/default', 'GET')
      setCvDefault(response)
    } catch {
      setCvDefault(null)
    }
  }, [])

  useEffect(() => {
    loadData()
    loadDefaultCv()
  }, [loadData, loadDefaultCv])

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    const { cv, isUpload } = deleteTarget
    try {
      await apiFetch(isUpload ? `/cv/uploads/${cv._id}` : `/cv/${cv._id}`, 'DELETE')
      if (isUpload) setCvUploads((prev) => prev.filter((item) => item._id !== cv._id))
      else setCvList((prev) => prev.filter((item) => item._id !== cv._id))
      loadDefaultCv()
      toast.success('Đã xoá CV')
      setDeleteTarget(null)
    } catch (err) {
      toast.error('Xoá thất bại: ' + err.message)
    } finally {
      setDeleting(false)
    }
  }

  const handleSetDefault = async (id, type) => {
    try {
      await apiFetch(`/cv/${id}/set-default`, 'POST', { type })
      toast.success('Đã cập nhật CV mặc định')
      loadDefaultCv()
    } catch (err) {
      toast.error('Không thể đặt CV mặc định: ' + err.message)
    }
  }

  const handleUpload = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.pdf,.doc,.docx'
    input.multiple = true
    input.onchange = async (e) => {
      const files = Array.from(e.target.files || [])
      if (!files.length) return
      const formData = new FormData()
      files.forEach((file) => formData.append('files', file))
      setCvUploadLoading(true)
      try {
        await apiFetch('/cv/uploads', 'POST', formData)
        toast.success('Tải lên CV thành công!')
        const updatedUploads = await apiFetch('/cv/my/uploads', 'GET')
        setCvUploads(Array.isArray(updatedUploads) ? updatedUploads : [])
        loadDefaultCv()
      } catch (err) {
        toast.error('Tải lên thất bại: ' + err.message)
      } finally {
        setCvUploadLoading(false)
      }
    }
    input.click()
  }

  return (
    <div className="min-h-screen pb-16">
      {previewId &&
        (cvType === 'CVUpload' ? (
          <PdfModal cvId={previewId} onClose={() => setPreviewId(null)} />
        ) : (
          <CVPreviewModal cvId={previewId} onClose={() => setPreviewId(null)} />
        ))}

      <BannerText
        title="Quản lý hồ sơ CV"
        caption="Tạo CV trực tuyến hoặc tải lên bản CV PDF/Word và đặt làm hồ sơ mặc định để nhận lời mời từ doanh nghiệp."
      />

      <div className="container-responsive py-8 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <aside className="lg:col-span-3">
            <Sidebar />
          </aside>

          <div className="lg:col-span-9 space-y-6">
            <CVSection
              title="CV tạo trực tuyến trên Jobiverse"
              subtitle="Dễ dàng chỉnh sửa và xuất PDF bất cứ lúc nào"
              cvList={cvList}
              loading={loading}
              onCreate={() => navigate('/cv')}
              onDelete={(cv) => setDeleteTarget({ cv, isUpload: false })}
              onSetDefault={(id) => handleSetDefault(id, 'CV')}
              cvDefault={cvDefault}
              type="CV"
              onPreview={(id) => {
                setPreviewId(id)
                setCvType('CV')
              }}
            />

            <CVSection
              title="CV đã tải lên từ thiết bị"
              subtitle="Hỗ trợ tệp .pdf, .doc, .docx dung lượng tối đa 5MB"
              cvList={cvUploads}
              loading={cvUploadLoading}
              onCreate={handleUpload}
              onDelete={(cv) => setDeleteTarget({ cv, isUpload: true })}
              onSetDefault={(id) => handleSetDefault(id, 'CVUpload')}
              cvDefault={cvDefault}
              type="CVUpload"
              onPreview={(id) => {
                setPreviewId(id)
                setCvType('CVUpload')
              }}
            />
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xoá hồ sơ CV?"
        description={`Bạn có chắc muốn xoá CV "${deleteTarget?.cv?.title || ''}"?`}
        confirmLabel="Xoá CV"
        variant="danger"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}

export default CVManager
