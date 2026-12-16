import React from 'react';
import { FileSearch, Database, CheckCircle2, Loader2 } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { isPreparingStatus, preparationMessage } from '../../utils/documents';

export default function ProcessingStatus({ processing, status, uploadDate }) {
  const p = processing || { pagesProcessed: 0, chunksIndexed: 0, progress: 0, indexed: false, measured: false };
  const done = status === 'ready';
  const failed = status === 'failed';

  if (!p.measured) {
    const message = failed
      ? 'Preparation failed. This file cannot be used until it is uploaded again.'
      : done
        ? 'The library has marked this file ready.'
        : isPreparingStatus(status)
          ? preparationMessage({ status, uploadDate, processing: p })
          : 'The library has not reported a finished status for this file.';
    return (
      <div className="rounded-xl border border-line bg-panel p-4">
        <div className="flex items-center justify-between gap-3 mb-2">
          <p className="text-[10px] uppercase tracking-wider text-ink2/70 font-medium">Library status</p>
          <StatusBadge status={status} uploadDate={uploadDate} measured={false} />
        </div>
        <p className="text-sm text-ink2 leading-relaxed">{message}</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-line bg-panel p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[10px] uppercase tracking-wider text-ink2/70 font-medium">Processing pipeline</p>
        <span className="text-[10px] text-ink2/70 font-mono">{p.progress}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-panel2 overflow-hidden mb-4">
        <div
          className={`h-full rounded-full transition-all duration-700 ${done ? 'bg-success' : failed ? 'bg-danger' : 'bg-gradient-to-r from-success to-accent'}`}
          style={{ width: `${Math.max(p.progress, 3)}%` }}
        />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {[
          { icon: FileSearch, label: 'Pages processed', value: `${p.pagesProcessed}${done ? ' ✓' : ''}`, active: p.pagesProcessed > 0, done },
          { icon: Database, label: 'Chunks indexed', value: `${p.chunksIndexed}`, active: p.chunksIndexed > 0, done: p.indexed },
          { icon: CheckCircle2, label: 'Indexing', value: p.indexed || done ? 'Complete' : failed ? 'Failed' : 'In progress', active: true, done: p.indexed || done },
          { icon: Loader2, label: 'Status', value: done ? 'Ready' : failed ? 'Failed' : 'Processing', active: !done && !failed, spin: !done && !failed, done },
        ].map(({ icon: Icon, label, value, done: itemDone, spin }) => (
          <div key={label} className="rounded-lg bg-panel2/50 border border-line/70 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-ink2/80">
              <Icon size={12} className={spin && !itemDone ? 'animate-spin' : ''} />
              <p className="text-[10px] uppercase tracking-wider truncate">{label}</p>
            </div>
            <p className={`mt-1 text-xs font-mono ${itemDone ? 'text-success' : failed ? 'text-danger' : 'text-ink'}`}>{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
