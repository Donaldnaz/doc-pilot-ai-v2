import React, { useEffect, useMemo, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Bot, PanelRightClose, PanelRightOpen, Sparkles, FileSearch, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import DocumentPreview from '../components/documents/DocumentPreview';
import DocumentMetadata from '../components/documents/DocumentMetadata';
import ProcessingStatus from '../components/documents/ProcessingStatus';
import ChatPanel from '../components/chat/ChatPanel';
import EmptyState from '../components/common/EmptyState';
import LoadingState from '../components/common/LoadingState';
import { statusLabel } from '../utils/documents';

const SUGGESTED = [
  'Summarise this document.',
  'What are the key findings?',
  'Identify risks and concerns.',
  'Extract important dates and commitments.',
  'Explain the main recommendations.',
  'What questions should I ask based on this document?',
];

export default function DocumentWorkspace() {
  const { id } = useParams();
  const { documents, loading, createConversation, conversations, setPageTitle } = useApp();
  const [panelOpen, setPanelOpen] = useState(true);
  const [conversationId, setConversationId] = useState(null);
  const createdFor = useRef(null);

  const doc = useMemo(() => documents.find((d) => d.id === id), [documents, id]);

  useEffect(() => {
    if (!doc) return undefined;
    setPageTitle(doc.name);
    return () => setPageTitle('');
  }, [doc, setPageTitle]);

  useEffect(() => {
    if (!doc || loading) return;
    const existing = [...conversations]
      .filter((c) => c.documentIds?.includes(doc.id))
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))[0];
    if (existing) {
      setConversationId(existing.id);
      createdFor.current = doc.id;
      return;
    }
    if (createdFor.current === doc.id) return;
    createdFor.current = doc.id;
    const conv = createConversation([doc.id]);
    setConversationId(conv.id);
  }, [doc, loading, conversations, createConversation]);

  if (loading) {
    return (
      <div className="p-4 md:p-6 max-w-7xl mx-auto">
        <LoadingState label="Opening document…" rows={3} />
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="p-6 max-w-xl mx-auto">
        <EmptyState
          icon={FileSearch}
          title="Document not found"
          description={`No document with id "${id}" exists in this session. It may have been removed, or the session state was reset.`}
          action={
            <Link to="/documents" className="inline-flex items-center gap-1.5 rounded-lg bg-accent/90 text-white px-3.5 py-2 text-sm font-medium hover:bg-accent transition-colors">
              <ArrowLeft size={14} /> Back to My Documents
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex items-center gap-3 px-4 md:px-5 py-3 border-b border-line bg-panel/50">
        <Link
          to="/documents"
          className="p-1.5 rounded-md text-ink2 hover:text-ink hover:bg-panel2 cursor-pointer shrink-0"
          title="Back to documents"
        >
          <ArrowLeft size={16} />
        </Link>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold truncate">{doc.name}</h2>
          <p className="text-[11px] text-ink2">
            {(doc.fileType || 'file').toUpperCase()} · {statusLabel(doc)}
          </p>
        </div>
        <button
          onClick={() => setPanelOpen((v) => !v)}
          className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] transition-colors cursor-pointer ${
            panelOpen ? 'border-accent/40 text-accent bg-accent/10' : 'border-line text-ink2 hover:text-ink'
          }`}
          title={panelOpen ? 'Hide AI assistant' : 'Show AI assistant'}
        >
          {panelOpen ? <PanelRightClose size={14} /> : <PanelRightOpen size={14} />}
          <span className="hidden md:inline">AI Assistant</span>
        </button>
      </div>

      <div className="flex flex-1 min-h-0 flex-col lg:flex-row">
        <div className="flex-1 min-w-0 overflow-y-auto p-4 md:p-5 space-y-4">
          <div className="h-[62vh] min-h-[420px] rounded-xl border border-line overflow-hidden bg-panel flex flex-col">
            <DocumentPreview document={doc} />
          </div>
          <DocumentMetadata document={doc} />
          <ProcessingStatus processing={doc.processing} status={doc.status} uploadDate={doc.uploadDate} />
        </div>

        {panelOpen && (
          <aside className="lg:w-[380px] xl:w-[420px] shrink-0 border-t lg:border-t-0 lg:border-l border-line bg-panel/40 flex flex-col min-h-[440px] lg:min-h-0">
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-line">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent/80 to-success/70 text-white flex items-center justify-center shrink-0">
                <Bot size={15} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold">DocPilot Assistant</p>
                <p className="text-[10px] text-ink2 truncate">Grounded in this document</p>
              </div>
              <Sparkles size={13} className="text-accent/60 shrink-0" />
            </div>
            {conversationId && (
              <ChatPanel
                conversationId={conversationId}
                documentIds={[doc.id]}
                attachedDocument={doc}
                onClearAttachment={() => {}}
                welcomeNote={`Ask anything about ${doc.name}. Answers cite the pages they came from.`}
                suggestedPrompts={SUGGESTED}
                className="flex-1"
              />
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
