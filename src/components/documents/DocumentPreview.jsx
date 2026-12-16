import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Download, RotateCw,
} from 'lucide-react';
import { mockDocumentExcerpts } from '../../data/mockDocuments';
import { formatDate, formatBytes } from '../../utils/format';

/**
 * Document viewer. Renders a page-by-page view of the extracted content.
 * When the storage service is connected, this component can be swapped for a
 * PDF.js viewer over the stored original.
 */
export default function DocumentPreview({ document: doc }) {
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const excerpts = useMemo(
    () => (doc?.excerpts?.length ? doc.excerpts : mockDocumentExcerpts[doc?.id] || []),
    [doc]
  );
  const totalPages = Math.max(excerpts.length, 1);

  useEffect(() => {
    setPage(1);
    setZoom(100);
  }, [doc?.id]);

  const pageExcerpt = excerpts.find((e) => e.page === page) || excerpts[0];

  const downloadDocument = useCallback(() => {
    const lines = [
      doc.name,
      '='.repeat(doc.name.length),
      '',
      `Document ID: ${doc.id}`,
      `File type: ${doc.fileType?.toUpperCase()}`,
      `File size: ${formatBytes(doc.size)}`,
      `Pages: ${doc.pages ?? '—'}`,
      `Uploaded: ${formatDate(doc.uploadDate)}`,
      `Processing status: ${doc.status}`,
      '',
      '— Extracted content —',
      '',
      ...excerpts.map((e) => `[Page ${e.page}]\n${e.excerpt}\n`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = doc.name.replace(/\.[^.]+$/, '') + '.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, [doc, excerpts]);

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Toolbar */}
      <div className="flex items-center gap-1 px-3 py-2 border-b border-line bg-panel/80 rounded-t-xl">
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page <= 1}
          className="p-1.5 rounded-md text-ink2 hover:text-ink hover:bg-panel2 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
          aria-label="Previous page"
        >
          <ChevronLeft size={15} />
        </button>
        <span className="text-[11px] text-ink2 font-mono px-1">
          Page {page} / {totalPages}
        </span>
        <button
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page >= totalPages}
          className="p-1.5 rounded-md text-ink2 hover:text-ink hover:bg-panel2 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
          aria-label="Next page"
        >
          <ChevronRight size={15} />
        </button>

        <div className="w-px h-5 bg-line mx-1.5" />

        <button
          onClick={() => setZoom((z) => Math.max(60, z - 10))}
          className="p-1.5 rounded-md text-ink2 hover:text-ink hover:bg-panel2 cursor-pointer"
          aria-label="Zoom out"
        >
          <ZoomOut size={15} />
        </button>
        <span className="text-[11px] text-ink2 w-9 text-center font-mono">{zoom}%</span>
        <button
          onClick={() => setZoom((z) => Math.min(160, z + 10))}
          className="p-1.5 rounded-md text-ink2 hover:text-ink hover:bg-panel2 cursor-pointer"
          aria-label="Zoom in"
        >
          <ZoomIn size={15} />
        </button>
        <button
          onClick={() => setZoom(100)}
          className="p-1.5 rounded-md text-ink2 hover:text-ink hover:bg-panel2 cursor-pointer"
          aria-label="Reset zoom"
        >
          <RotateCw size={14} />
        </button>

        <div className="flex-1" />

        <button
          onClick={downloadDocument}
          className="flex items-center gap-1.5 rounded-md bg-panel2 border border-line px-2.5 py-1.5 text-[11px] text-ink2 hover:text-accent hover:border-accent/40 transition-colors cursor-pointer"
          title="Download document"
        >
          <Download size={12} /> Download
        </button>
      </div>

      {/* Page canvas */}
      <div className="flex-1 overflow-auto bg-[#e8e1d4] p-4 md:p-6 flex items-start justify-center min-h-0">
        <div
          className="bg-white text-slate-800 rounded-sm shadow-2xl overflow-hidden flex flex-col"
          style={{ width: `${(zoom / 100) * 620}px`, maxWidth: '100%', transition: 'width .15s ease' }}
        >
          {/* Page header */}
          <div className="px-8 pt-6 pb-2 border-b border-slate-200 flex items-baseline justify-between">
            <p className="text-[10px] tracking-widest text-slate-400 uppercase">{doc?.name}</p>
            <p className="text-[10px] text-slate-400">{page} of {totalPages}</p>
          </div>
          <div className="px-8 py-6 space-y-3.5 font-serif flex-1 min-h-[280px]">
            {pageExcerpt ? (
              <p className="text-[13px] leading-[1.9] text-slate-700">
                {pageExcerpt.excerpt}
              </p>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center px-6 py-16">
                <p className="text-[13px] text-slate-500 leading-relaxed max-w-xs">
                  No page preview is stored for this file yet. You can still ask the assistant about it — answers come from the indexed text.
                </p>
              </div>
            )}
          </div>
          <div className="px-8 py-3 border-t border-slate-200 text-center">
            <p className="text-[9px] text-slate-400">{doc?.name}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
