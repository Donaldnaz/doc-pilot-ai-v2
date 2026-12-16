import React from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';
import FileTypeIcon from '../common/FileTypeIcon';
import StatusBadge from '../common/StatusBadge';
import { formatBytes, formatDate } from '../../utils/format';
import { documentPath, isLongPreparing } from '../../utils/documents';

export default function DocumentCard({ doc, onRename, onRemove }) {
  return (
    <article className="group relative rounded-2xl border border-line bg-panel p-5 hover:border-accent/40 transition-colors">
      <Link
        to={documentPath(doc.id)}
        className="absolute inset-0 rounded-2xl"
        aria-label={`Open ${doc.name}`}
      />
      <div className="relative flex items-start gap-3 pointer-events-none">
        <FileTypeIcon fileName={doc.name} size={20} />
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-medium leading-snug" title={doc.name}>
            {doc.name}
          </p>
          <p className="mt-1.5 text-[13px] text-ink2">
            {(doc.fileType || 'file').toUpperCase()} · {formatBytes(doc.size)} · {formatDate(doc.uploadDate)}
          </p>
        </div>
        <div className="pointer-events-auto relative z-10 flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => onRename(doc)}
            className="p-1.5 rounded-md text-ink3 hover:text-accent hover:bg-panel2 cursor-pointer"
            title="Rename"
          >
            <Pencil size={14} />
          </button>
          <button
            type="button"
            onClick={() => onRemove(doc)}
            className="p-1.5 rounded-md text-ink3 hover:text-danger hover:bg-danger/10 cursor-pointer"
            title="Remove"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      <div className="relative mt-4 pointer-events-none">
        <StatusBadge status={doc.status} uploadDate={doc.uploadDate} measured={doc.processing?.measured} />
        {isLongPreparing(doc) && (
          <p className="mt-2 text-[12px] leading-snug text-ink2">
            Still being prepared. The library has not marked this file ready.
          </p>
        )}
      </div>
    </article>
  );
}
