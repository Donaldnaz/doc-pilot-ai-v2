import React from 'react';
import { CheckCircle2, Loader2, UploadCloud, XCircle } from 'lucide-react';

const STATUS = {
  ready:      { label: 'Ready',      Icon: CheckCircle2, cls: 'text-success bg-success/10 border-success/25' },
  processing: { label: 'Processing', Icon: Loader2,      cls: 'text-warn bg-warn/10 border-warn/25', spin: true },
  uploaded:       { label: 'Uploaded', Icon: UploadCloud, cls: 'text-accent bg-accent/10 border-accent/25' },
  pending_upload: { label: 'Pending',  Icon: UploadCloud, cls: 'text-warn bg-warn/10 border-warn/25' },
  failed:         { label: 'Failed',   Icon: XCircle,     cls: 'text-danger bg-danger/10 border-danger/25' },
};

export default function StatusBadge({ status }) {
  const s = STATUS[status] || STATUS.uploaded;
  const { Icon } = s;
  return (
    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full border text-[11px] font-medium ${s.cls}`}>
      <Icon size={10} className={s.spin ? 'animate-spin' : ''} />
      {s.label}
    </span>
  );
}
