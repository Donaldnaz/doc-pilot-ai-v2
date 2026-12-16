import React, { useRef, useState, useCallback } from 'react';
import { UploadCloud, CheckCircle2, Loader2, FileUp } from 'lucide-react';
import { formatBytes, fileExtension } from '../../utils/format';

const ACCEPTED = ['pdf', 'docx', 'doc', 'xlsx', 'pptx', 'txt'];
const MAX_SIZE = 50 * 1024 * 1024;

export default function DocumentUploader({ onUpload }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [queue, setQueue] = useState([]); // {id, name, size, stage, progress, error}

  const validate = (file) => {
    const ext = fileExtension(file.name);
    if (!ACCEPTED.includes(ext)) return `Unsupported file type ".${ext}". Allowed: ${ACCEPTED.join(', ')}.`;
    if (file.size > MAX_SIZE) return 'File exceeds the 50 MB limit.';
    return null;
  };

  const processFile = useCallback(
    async (file) => {
      const error = validate(file);
      const itemId = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      if (error) {
        setQueue((q) => [...q, { id: itemId, name: file.name, size: file.size, stage: 'error', error }]);
        return;
      }
      setQueue((q) => [...q, { id: itemId, name: file.name, size: file.size, stage: 'uploading', progress: 0 }]);

      // Simulated upload progress
      for (let p = 0; p <= 100; p += 12 + Math.floor(Math.random() * 12)) {
        await new Promise((r) => setTimeout(r, 130));
        setQueue((q) => q.map((i) => (i.id === itemId ? { ...i, progress: Math.min(p, 100) } : i)));
      }
      setQueue((q) => q.map((i) => (i.id === itemId ? { ...i, stage: 'processing', progress: 100 } : i)));

      try {
        const docId = await onUpload(file);
        setQueue((q) =>
          q.map((i) => (i.id === itemId ? { ...i, stage: 'done', docId } : i))
        );
        setTimeout(() => setQueue((q) => q.filter((i) => i.id !== itemId)), 5000);
      } catch (err) {
        setQueue((q) =>
          q.map((i) => (i.id === itemId ? { ...i, stage: 'error', error: err.message } : i))
        );
      }
    },
    [onUpload]
  );

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    Array.from(e.dataTransfer.files).forEach(processFile);
  };

  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center cursor-pointer transition-all ${
          dragging
            ? 'border-accent bg-accent/[0.07] scale-[1.005]'
            : 'border-line bg-panel hover:border-accent/40'
        }`}
      >
        <div className="p-3 rounded-full bg-accent/10 border border-accent/25 text-accent">
          <UploadCloud size={24} />
        </div>
        <p className="mt-3.5 text-sm font-medium">Drag & drop documents here</p>
        <p className="mt-1 text-xs text-ink2">or click to browse · PDF, DOCX, XLSX, PPTX, TXT · max 50 MB</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPTED.map((e) => `.${e}`).join(',')}
        className="hidden"
        onChange={(e) => {
          Array.from(e.target.files).forEach(processFile);
          e.target.value = '';
        }}
      />

      {/* Upload queue */}
      {queue.length > 0 && (
        <div className="mt-4 space-y-2">
          {queue.map((item) => (
            <div key={item.id} className="rounded-lg border border-line bg-panel px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                {item.stage === 'done' ? (
                  <CheckCircle2 size={14} className="text-success shrink-0" />
                ) : item.stage === 'error' ? (
                  <span className="text-red-300 text-xs">⚠</span>
                ) : item.stage === 'processing' ? (
                  <Loader2 size={14} className="text-amber-300 animate-spin shrink-0" />
                ) : (
                  <FileUp size={14} className="text-accent shrink-0" />
                )}
                <span className="text-xs truncate flex-1">{item.name}</span>
                <span className="text-[10px] text-ink2">{formatBytes(item.size)}</span>
              </div>
              {item.stage === 'uploading' && (
                <div className="mt-2 h-1 rounded-full bg-panel2 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-success to-accent transition-all duration-200"
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
              )}
              <p className="mt-1 text-[10px] text-ink2/70">
                {item.stage === 'uploading' && `Uploading… ${item.progress}%`}
                {item.stage === 'processing' && 'Queued for processing — extracting text and indexing…'}
                {item.stage === 'done' && 'Added to your library and processing has started.'}
                {item.stage === 'error' && (item.error || 'Upload failed.')}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
