import React, { useEffect, useRef, useState } from 'react';
import { Bot, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import SuggestedPrompts from './SuggestedPrompts';
import LoadingState from '../common/LoadingState';

function TypingIndicator() {
  return (
    <div className="flex gap-2.5">
      <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent/80 to-success/70 text-white flex items-center justify-center shrink-0 mt-0.5">
        <Bot size={15} />
      </div>
      <div className="rounded-xl rounded-tl-sm bg-panel border border-line px-4 py-3 flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-accent/70 animate-bounce"
            style={{ animationDelay: `${i * 150}ms` }}
          />
        ))}
        <span className="ml-1.5 text-[11px] text-ink2">Searching your documents…</span>
      </div>
    </div>
  );
}

/**
 * Reusable chat panel, used both docked in the document workspace and as the
 * full-page AI Assistant. All message persistence and the transport layer
 * live in AppContext / chatService, keeping this component presentation-only.
 */
export default function ChatPanel({
  conversationId,
  documentIds = [],
  attachedDocument = null,
  onClearAttachment,
  onPickAttachment,
  suggestedPrompts = [],
  welcomeNote = 'Ask anything about your documents. I ground every answer in your knowledge library.',
  header,
  initialPrompt = null,
  className = '',
}) {
  const { conversations, sendChatMessage, loading } = useApp();
  const [isTyping, setIsTyping] = useState(false);
  const [sendError, setSendError] = useState(null);
  const scrollRef = useRef(null);
  const initialPromptRef = useRef(initialPrompt);
  const conversation = conversations.find((c) => c.id === conversationId);
  const messages = conversation?.messages || [];

  useEffect(() => {
    if (initialPromptRef.current && conversationId && messages.length === 0) {
      const p = initialPromptRef.current;
      initialPromptRef.current = null;
      sendRef.current(p);
    }
  }, [conversationId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages.length, isTyping]);

  const send = async (content) => {
    setIsTyping(true);
    setSendError(null);
    try {
      await sendChatMessage(conversationId, content, documentIds);
    } catch (err) {
      setSendError(err.message || 'The assistant could not be reached.');
    } finally {
      setIsTyping(false);
    }
  };
  const sendRef = useRef(send);
  sendRef.current = send;

  if (loading) {
    return <LoadingState label="Loading conversation…" rows={2} className={className} />;
  }

  return (
    <div className={`flex flex-col min-h-0 ${className}`}>
      {header}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6 min-h-0">
        <div className="mx-auto w-full max-w-4xl space-y-4">
        {messages.length === 0 && !isTyping && (
          <div className="pt-8 pb-4">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-accent/20 to-success/10 border border-accent/25 flex items-center justify-center glow-accent">
              <Bot size={22} className="text-accent" />
            </div>
            <p className="mt-4 text-center text-[15px] text-ink2 leading-relaxed">{welcomeNote}</p>
            {suggestedPrompts.length > 0 && (
              <div className="mt-6">
                <p className="mb-2.5 px-1 text-[10px] uppercase tracking-wider text-ink2/70 font-medium flex items-center gap-1.5">
                  <Sparkles size={11} className="text-accent/70" /> Suggested
                </p>
                <SuggestedPrompts prompts={suggestedPrompts} onSelect={send} />
              </div>
            )}
          </div>
        )}

        {messages.map((m) => (
          <ChatMessage key={m.id} message={m} onFollowUp={send} />
        ))}

        {isTyping && <TypingIndicator />}

        {sendError && (
          <div className="rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs text-danger">
            {sendError} — your message was not answered. Please try again.
          </div>
        )}
        </div>
      </div>
      <ChatInput
        onSend={send}
        disabled={isTyping}
        attachedDocument={attachedDocument}
        onClearAttachment={onClearAttachment}
        onPickAttachment={onPickAttachment}
      />
    </div>
  );
}
