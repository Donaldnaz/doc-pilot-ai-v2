import React from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Trash2, Eye } from 'lucide-react';
import FileTypeIcon from '../common/FileTypeIcon';
import StatusBadge from '../common/StatusBadge';
import { formatBytes, formatDate } from '../../utils/format';
import { documentPath } from '../../utils/documents';

export default function DocumentTable({ documents, onRename, onRemove }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-panel">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-line text-[11px] uppercase tracking-wider text-ink2/70">
            <th className="px-4 py-3 font-medium">Document</th>
            <th className="px-4 py-3 font-medium">Type</th>
            <th className="px-4 py-3 font-medium">Size</th>
            <th className="px-4 py-3 font-medium">Pages</th>
            <th className="px-4 py-3 font-medium">Uploaded</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {documents.map((doc) => (
            <tr key={doc.id} className="border-b border-line/50 hover:bg-panel2/40 transition-colors">
              <td className="px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <FileTypeIcon fileName={doc.name} size={15} />
                  <Link
                    to={documentPath(doc.id)}
                    className="text-sm text-ink hover:text-accent truncate max-w-[240px] transition-colors"
                    title={doc.name}
                  >
                    {doc.name}
                  </Link>
                </div>
              </td>
              <td className="px-4 py-3 text-xs text-ink2 uppercase">{doc.fileType}</td>
              <td className="px-4 py-3 text-xs text-ink2">{formatBytes(doc.size)}</td>
              <td className="px-4 py-3 text-xs text-ink2">{doc.pages ?? '—'}</td>
              <td className="px-4 py-3 text-xs text-ink2">{formatDate(doc.uploadDate)}</td>
              <td className="px-4 py-3">
                <StatusBadge status={doc.status} uploadDate={doc.uploadDate} measured={doc.processing?.measured} />
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1">
                  <Link
                    to={documentPath(doc.id)}
                    className="p-1.5 rounded-md text-ink2 hover:text-accent hover:bg-panel2 cursor-pointer"
                    title="Open workspace"
                  >
                    <Eye size={14} />
                  </Link>
                  <button
                    onClick={() => onRename(doc)}
                    className="p-1.5 rounded-md text-ink2 hover:text-accent hover:bg-panel2 cursor-pointer"
                    title="Rename"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => onRemove(doc)}
                    className="p-1.5 rounded-md text-ink2 hover:text-red-300 hover:bg-red-500/10 cursor-pointer"
                    title="Remove"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
