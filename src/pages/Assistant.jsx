import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Plus, MessageSquareText, Bot, Trash2, Eraser, Menu, FileText, X, ChevronDown,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import ChatPanel from '../components/chat/ChatPanel';
import Button from '../components/common/Button';
import { formatRelative } from '../utils/format';

const SUGGESTED = [
  'Summarise the latest uploaded report.',
  "What are our company's main policies?",
  'Identify potential risks in a proposal.',
  'Compare two business documents.',
  'Find all references to a particular topic.',
];

const WELCOME = 'Ask a question about your documents.';

export default function Assistant() {
  const { conversations, documents, loading, createConversation, clearConversation, deleteConversation } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [activeId, setActiveId] = useState(null);
  const [listOpen, setListOpen] = useState(false);
  const [attachDoc, setAttachDoc] = useState(null);
  const [attachOpen, setAttachOpen] = useState(false);
  const [initialPrompt, setInitialPrompt] = useState(null);
  const promptHandled = useRef(false);

  const visible = useMemo(
    () => conversations.filter((c) => c.scope !== 'document' || c.messages.length > 0),
    [conversations]
  );
  const active = conversations.find((c) => c.id === activeId);
  const attachable = documents.filter((d) => d.status !== 'failed');

  useEffect(() => {
    if (loading) return;
    const prompt = location.state?.prompt;
    if (prompt && !promptHandled.current) {
      promptHandled.current = true;
      const conv = createConversation();
      setActiveId(conv.id);
      setInitialPrompt(prompt);
      navigate('/assistant', { replace: true, state: {} });
      return;
    }
    if (visible.length === 0) {
      const conv = createConversation();
      setActiveId(conv.id);
      return;
    }
    if (!activeId || !visible.some((c) => c.id === activeId)) {
      setActiveId(visible[0].id);
    }
  }, [loading, location.state, conversations, visible, activeId, createConversation, navigate]);

  const newConversation = () => {
    const conv = createConversation(attachDoc ? [attachDoc.id] : []);
    setActiveId(conv.id);
    setListOpen(false);
  };

  return (
    <div className="flex h-full min-h-0">
      {/* Conversation sidebar */}
      <div
        className={`${
          listOpen ? 'flex' : 'hidden md:flex'
        } w-full md:w-56 shrink-0 flex-col border-r border-line bg-sidebar/60 md:flex`}
      >
        <div className="flex items-center justify-between px-3 py-3 border-b border-line">
          <p className="text-[10px] uppercase tracking-wider text-ink2/70 font-medium px-1">Conversations</p>
          <button
            onClick={() => setListOpen(false)}
            className="md:hidden p-1 rounded text-ink2 hover:text-ink cursor-pointer"
            aria-label="Close conversation list"
          >
            <X size={14} />
          </button>
        </div>
        <div className="p-2.5">
          <Button className="w-full" size="sm" onClick={newConversation}>
            <Plus size={13} /> New conversation
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-1">
          {visible.map((c) => (
            <div
              key={c.id}
              className={`group flex items-center gap-2 rounded-lg px-2.5 py-2 cursor-pointer transition-colors ${
                c.id === activeId
                  ? 'bg-accent/10 border border-accent/25'
                  : 'border border-transparent hover:bg-panel2/70'
              }`}
              onClick={() => { setActiveId(c.id); setListOpen(false); }}
            >
              <MessageSquareText size={13} className={c.id === activeId ? 'text-accent shrink-0' : 'text-ink2/70 shrink-0'} />
              <div className="min-w-0 flex-1">
                <p className={`text-xs truncate ${c.id === activeId ? 'text-accent' : 'text-ink2'}`}>{c.title}</p>
                <p className="text-[9px] text-ink2/60 mt-0.5">
                  {c.messages.length} messages · {formatRelative(c.updatedAt)}
                </p>
              </div>
              {c.messages.length > 0 && (
                <button
                  onClick={(e) => { e.stopPropagation(); clearConversation(c.id); }}
                  className="p-1 rounded text-ink2/50 hover:text-ink cursor-pointer"
                  title="Clear messages"
                >
                  <Eraser size={11} />
                </button>
              )}
              <button
                onClick={(e) => { e.stopPropagation(); deleteConversation(c.id); }}
                className="p-1 rounded text-ink2/50 opacity-0 group-hover:opacity-100 hover:text-red-300 cursor-pointer"
                title="Delete conversation"
              >
                <Trash2 size={11} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Main conversation area */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex items-center gap-2.5 px-4 py-2.5 border-b border-line bg-panel/50">
          <button
            onClick={() => setListOpen((v) => !v)}
            className="md:hidden p-1.5 rounded-md text-ink2 hover:text-ink cursor-pointer"
            aria-label="Conversations"
          >
            <Menu size={16} />
          </button>
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent/80 to-success/70 text-white flex items-center justify-center shrink-0">
            <Bot size={15} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold truncate">{active?.title || 'New conversation'}</p>
            <p className="text-[13px] text-ink2">Answers stay grounded in your documents.</p>
          </div>
          <Button variant="secondary" size="sm" onClick={newConversation}>
            <Plus size={13} /> New
          </Button>
          {active && active.messages.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => clearConversation(active.id)}>
              <Eraser size={13} /> Clear
            </Button>
          )}
        </div>

        <ChatPanel
          key={activeId}
          conversationId={activeId}
          documentIds={attachDoc ? [attachDoc.id] : []}
          attachedDocument={attachDoc}
          onClearAttachment={() => setAttachDoc(null)}
          onPickAttachment={() => setAttachOpen(true)}
          welcomeNote={WELCOME}
          suggestedPrompts={SUGGESTED}
          initialPrompt={initialPrompt}
          className="flex-1"
        />
      </div>

      {/* Attach document modal */}
      {attachOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#030a16]/70 backdrop-blur-sm" onClick={() => setAttachOpen(false)}>
          <div className="w-full max-w-md bg-panel border border-line rounded-xl shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="px-5 py-3.5 border-b border-line flex items-center justify-between">
              <h3 className="text-sm font-semibold">Attach a document as context</h3>
              <button onClick={() => setAttachOpen(false)} className="p-1 rounded-md text-ink2 hover:text-ink cursor-pointer">
                <X size={15} />
              </button>
            </div>
            <div className="p-2">
              {attachable.length === 0 && (
                <p className="px-3 py-4 text-xs text-ink2">Upload a document before attaching one.</p>
              )}
              {attachable.map((d) => (
                <button
                  key={d.id}
                  onClick={() => { setAttachDoc(d); setAttachOpen(false); }}
                  className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left hover:bg-panel2/70 cursor-pointer"
                >
                  <FileText size={14} className="text-accent/70 shrink-0" />
                  <span className="text-xs truncate">{d.name}</span>
                </button>
              ))}
              <p className="px-3 py-2 text-[10px] text-ink2/60">
                The assistant will ground its answers in the attached document.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
