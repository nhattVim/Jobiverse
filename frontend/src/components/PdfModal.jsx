import { ArrowDownTrayIcon, DocumentTextIcon, XMarkIcon } from '@heroicons/react/24/outline'
import React, { useState, useEffect, useMemo, useRef } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import 'react-pdf/dist/esm/Page/AnnotationLayer.css'
import 'react-pdf/dist/esm/Page/TextLayer.css'
import SpinnerLoading from '../shared/loading/SpinnerLoading'

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString()

export default function PdfModal({ cvId, onClose }) {
  const [numPages, setNumPages] = useState(null)
  const [pageNumber, setPageNumber] = useState(1)
  const [loadError, setLoadError] = useState(false)
  const dialogRef = useRef(null)

  const fileUrl = `${import.meta.env.VITE_API_URL}/cv/uploads/${cvId}`
  const file = useMemo(() => ({
    url: fileUrl,
    withCredentials: true
  }), [fileUrl])

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
    const handleClose = () => onClose?.()
    dialog?.addEventListener('close', handleClose)
    return () => dialog?.removeEventListener('close', handleClose)
  }, [onClose])

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' })}
      aria-labelledby="pdf-modal-title"
      className="modern-dialog m-auto w-[min(95vw,820px)] max-h-[92dvh] rounded-2xl bg-surface p-0 text-ink shadow-2xl border border-line"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface px-5 py-3.5">
        <h1 id="pdf-modal-title" className="font-display text-base font-bold text-ink">
          Xem trước hồ sơ CV
        </h1>
        <div className="flex items-center gap-2">
          <a
            href={fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-muted transition-colors"
          >
            <ArrowDownTrayIcon className="h-4 w-4" aria-hidden="true" />
            Tải xuống
          </a>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Đóng xem trước"
            className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors cursor-pointer"
          >
            <XMarkIcon className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="max-h-[78dvh] overflow-y-auto p-4 sm:p-6 bg-canvas flex flex-col items-center">
        {loadError ? (
          <div className="flex flex-col items-center justify-center py-12 text-center max-w-sm">
            <DocumentTextIcon className="h-12 w-12 text-ink-subtle mb-3" aria-hidden="true" />
            <p className="font-semibold text-ink">Không thể xem trực tiếp định dạng tệp này</p>
            <p className="mt-1 text-sm text-ink-muted">
              Tệp Word (.doc/.docx) hoặc tệp hỏng không hỗ trợ xem trực tiếp trong trình duyệt. Bạn có thể tải xuống để mở.
            </p>
            <a
              href={fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark transition-colors"
            >
              <ArrowDownTrayIcon className="h-4 w-4" aria-hidden="true" />
              Tải tệp CV xuống
            </a>
          </div>
        ) : (
          <Document
            file={file}
            onLoadSuccess={({ numPages: total }) => {
              setNumPages(total)
              setPageNumber(1)
            }}
            onLoadError={() => setLoadError(true)}
            loading={
              <div className="py-12">
                <SpinnerLoading color="border-brand" />
              </div>
            }
            className="flex flex-col items-center"
          >
            <Page
              pageNumber={pageNumber}
              width={Math.min(720, typeof window !== 'undefined' ? window.innerWidth - 64 : 720)}
            />
          </Document>
        )}
      </div>

      {numPages > 1 && !loadError && (
        <div className="flex items-center justify-center gap-3 border-t border-line bg-surface px-4 py-3">
          <button
            type="button"
            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            disabled={pageNumber <= 1}
            className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink hover:bg-surface-muted disabled:opacity-40 cursor-pointer"
          >
            Trang trước
          </button>
          <span className="text-sm text-ink-muted">
            Trang {pageNumber} / {numPages}
          </span>
          <button
            type="button"
            onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
            disabled={pageNumber >= numPages}
            className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink hover:bg-surface-muted disabled:opacity-40 cursor-pointer"
          >
            Trang sau
          </button>
        </div>
      )}
    </dialog>
  )
}
