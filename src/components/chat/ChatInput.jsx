import React, { useRef, useState } from 'react';
import { Send, Paperclip, X, FileText } from 'lucide-react';
import { formatBytes } from '../../utils/format';

export default function ChatInput({ onSend, disabled, placeholder = 'Ask DocPilot Assistant…', attachedDocument, onClearAttachment, onPickAttachment }) {
  const [text, setText] = useState('');
  const areaRef = useRef(null);

  const submit = () => {
    const value = text.trim();
    if (!value || disabled) return;
    onSend(value);
    setText('');
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="border-t border-line bg-panel/60 px-4 py-3">
      <div className="mx-auto w-full max-w-4xl">
      {attachedDocument && (
        <div className="mb-2 flex items-center gap-2 rounded-lg border border-accent/25 bg-accent/[0.06] px-2.5 py-1.5">
          <FileText size={13} className="text-accent" />
          <span className="text-[11px] text-ink2 truncate flex-1">{attachedDocument.name}</span>
          <span className="text-[10px] text-ink2/60">{formatBytes(attachedDocument.size)}</span>
          <button onClick={onClearAttachment} className="p-0.5 rounded text-ink2 hover:text-ink cursor-pointer" aria-label="Detach document">
            <X size={12} />
          </button>
        </div>
      )}
      <div className="flex items-end gap-2 rounded-xl border border-line bg-panel2/70 focus-within:border-accent/50 transition-colors px-2.5 py-2">
        {onPickAttachment && (
          <button
            onClick={onPickAttachment}
            className="p-1.5 rounded-md text-ink2/70 hover:text-accent cursor-pointer shrink-0"
            title="Attach a document as context"
          >
            <Paperclip size={15} />
          </button>
        )}
        <textarea
          ref={areaRef}
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className="flex-1 bg-transparent resize-none text-sm text-ink placeholder:text-ink2/60 outline-none max-h-28 py-1.5"
        />
        <button
          onClick={submit}
          disabled={disabled || !text.trim()}
          className="p-2 rounded-lg bg-accent/90 text-white hover:bg-accent disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all shrink-0"
          aria-label="Send message"
        >
          <Send size={15} />
        </button>
      </div>
      <p className="mt-1.5 text-[10px] text-ink2/60 text-center">
        Enter to send · Shift+Enter for a new line
        {attachedDocument ? ' · grounded in the attached document' : ''}
      </p>
      </div>
    </div>
  );
}
