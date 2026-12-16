import React from 'react';
import { FileSearch, Database, CheckCircle2, Loader2 } from 'lucide-react';

export default function ProcessingStatus({ processing, status }) {
  const p = processing || { pagesProcessed: 0, chunksIndexed: 0, progress: 0, indexed: false };
  const done = status === 'ready';
  return (
    <div className="rounded-xl border border-line bg-panel p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[10px] uppercase tracking-wider text-ink2/70 font-medium">Processing pipeline</p>
        <span className="text-[10px] text-ink2/70 font-mono">{p.progress}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-panel2 overflow-hidden mb-4">
        <div
          className={`h-full rounded-full transition-all duration-700 ${done ? 'bg-success' : 'bg-gradient-to-r from-success to-accent'}`}
          style={{ width: `${Math.max(p.progress, 3)}%` }}
        />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {[
          { icon: FileSearch, label: 'Pages processed', value: `${p.pagesProcessed}${status === 'ready' ? ' ✓' : ''}`, active: p.pagesProcessed > 0, done },
          { icon: Database, label: 'Chunks indexed', value: `${p.chunksIndexed}`, active: p.chunksIndexed > 0, done: p.indexed },
          { icon: CheckCircle2, label: 'Indexing', value: p.indexed || done ? 'Complete' : 'In progress', active: true, done: p.indexed || done },
          { icon: Loader2, label: 'Status', value: done ? 'Ready' : 'Processing', active: !done, spin: !done, done },
        ].map(({ icon: Icon, label, value, done: itemDone, spin }) => (
          <div key={label} className="rounded-lg bg-panel2/50 border border-line/70 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-ink2/80">
              <Icon size={12} className={spin && !itemDone ? 'animate-spin' : ''} />
              <p className="text-[10px] uppercase tracking-wider truncate">{label}</p>
            </div>
            <p className={`mt-1 text-xs font-mono ${itemDone ? 'text-success' : 'text-ink'}`}>{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
