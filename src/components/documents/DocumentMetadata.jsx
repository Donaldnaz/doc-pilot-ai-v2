import React from 'react';
import { Hash, HardDrive, FileStack, CalendarDays, Layers } from 'lucide-react';
import FileTypeIcon from '../common/FileTypeIcon';
import StatusBadge from '../common/StatusBadge';
import { formatBytes, formatDate } from '../../utils/format';

export default function DocumentMetadata({ document: doc }) {
  const items = [
    { icon: Hash, label: 'Document ID', value: doc.id },
    { icon: HardDrive, label: 'File size', value: formatBytes(doc.size) },
    { icon: Layers, label: 'File type', value: (doc.fileType || 'file').toUpperCase() },
    { icon: FileStack, label: 'Pages', value: doc.pages ?? '—' },
    { icon: CalendarDays, label: 'Uploaded', value: formatDate(doc.uploadDate) },
  ];
  return (
    <div className="rounded-xl border border-line bg-panel">
      <div className="flex items-center justify-between px-4 py-3 border-b border-line">
        <div className="flex items-center gap-2.5 min-w-0">
          <FileTypeIcon fileName={doc.name} size={16} />
          <div className="min-w-0">
            <p className="text-sm font-medium truncate" title={doc.name}>{doc.name}</p>
            <p className="text-[11px] text-ink2">Document metadata</p>
          </div>
        </div>
        <StatusBadge status={doc.status} uploadDate={doc.uploadDate} measured={doc.processing?.measured} />
      </div>
      <dl className="grid grid-cols-2 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-line/60">
        {items.map(({ icon: Icon, label, value }) => (
          <div key={label} className="px-4 py-3">
            <dt className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-ink2/70">
              <Icon size={11} /> {label}
            </dt>
            <dd className="mt-1 text-xs font-mono text-ink truncate" title={value}>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
