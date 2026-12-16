import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { getDocuments, getDocument, requestUploadUrl, completeUpload, buildLocalDocument } from '../services/documentService';
import { getConversations, sendMessage } from '../services/chatService';
import { USE_MOCK_API } from '../services/api';
import { generateId, fileExtension } from '../utils/format';
import { normalizeDocument } from '../utils/documents';
import { useAuth } from './AuthContext';

const STORAGE_KEY = 'docpilot_state_v1';

const AppContext = createContext(null);

function loadPersisted() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AppProvider({ children }) {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pageTitle, setPageTitle] = useState('');
  const hydratedRef = useRef(false);

  // Persist mock session state (documents + conversations) for this tab.
  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(USE_MOCK_API ? { documents, conversations } : { conversations })
      );
    } catch {
      /* storage full / unavailable — non-fatal */
    }
  }, [documents, conversations]);

  useEffect(() => {
    if (!user) {
      setDocuments([]);
      setConversations([]);
      setError(null);
      setLoading(false);
      hydratedRef.current = false;
      return undefined;
    }

    let cancelled = false;
    setLoading(true);
    (async () => {
      const persisted = loadPersisted();
      if (USE_MOCK_API && persisted && (persisted.documents?.length || persisted.conversations?.length)) {
        const docs = (persisted.documents || []).map(normalizeDocument);
        setDocuments(docs);
        setConversations(persisted.conversations || []);
        hydratedRef.current = true;
        setLoading(false);
        return;
      }
      try {
        const [docs, convs] = await Promise.all([getDocuments(), getConversations()]);
        if (cancelled) return;
        const normalized = (docs || []).map(normalizeDocument);
        setDocuments(normalized);
        setConversations((prev) => {
          const remote = convs || [];
          const remoteIds = new Set(remote.map((c) => c.id));
          const saved = (persisted?.conversations || []).filter((c) => !remoteIds.has(c.id));
          const local = prev.filter((c) => !remoteIds.has(c.id) && !saved.some((s) => s.id === c.id));
          return [...local, ...saved, ...remote];
        });
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load workspace data.');
      } finally {
        if (!cancelled) {
          hydratedRef.current = true;
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  // ---------------------------------------------------------------
  // Documents
  // ---------------------------------------------------------------

  const patchDocument = useCallback((id, patch) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...(typeof patch === 'function' ? patch(d) : patch) } : d))
    );
  }, []);

  const renameDocument = useCallback(
    (id, newName) => patchDocument(id, { name: newName }),
    [patchDocument]
  );

  const removeDocument = useCallback((id) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
  }, []);

  const refreshDocuments = useCallback(async () => {
    const remote = (await getDocuments()).map(normalizeDocument);
    setDocuments((prev) => {
      const ids = new Set(remote.map((d) => d.id));
      const pending = prev.filter((d) => !ids.has(d.id));
      return [...pending, ...remote];
    });
    setError(null);
  }, []);

  /**
   * Simulated upload. Runs the real service flow (upload-url → complete)
   * in mock mode, then simulates processing progress.
   * Returns the new document id.
   */
  const uploadDocument = useCallback(
    async (file) => {
      const ext = fileExtension(file.name);
      const typeMap = { pdf: 'application/pdf', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', doc: 'application/msword', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', txt: 'text/plain' };
      const contentType = typeMap[ext] || 'application/octet-stream';
      const { documentId, uploadUrl } = await requestUploadUrl({
        fileName: file.name,
        contentType,
        fileSize: file.size,
      });

      // Step 2 — upload file directly to S3 using the presigned URL
      if (!USE_MOCK_API) {
        const s3Response = await fetch(uploadUrl, {
          method: 'PUT',
          body: file,
          headers: { 'Content-Type': contentType },
        });
        if (!s3Response.ok) {
          throw new Error(`Failed to upload to S3: ${s3Response.status}`);
        }
      }

      // Step 3 — notify Lambda upload is done → triggers Knowledge Base sync
      await completeUpload({ documentId });

      const doc = normalizeDocument(buildLocalDocument({
        documentId,
        fileName: file.name,
        fileSize: file.size,
        fileType: ext,
      }));
      setDocuments((prev) => [doc, ...prev]);

      if (!USE_MOCK_API) {
        patchDocument(documentId, {
          status: 'processing',
          processing: { pagesProcessed: 0, chunksIndexed: 0, progress: 25, indexed: false },
        });
        const poll = async (attempt) => {
          try {
            const fresh = normalizeDocument(await getDocument(documentId));
            patchDocument(documentId, fresh);
            if (fresh.status === 'ready' || fresh.status === 'failed' || attempt >= 5) return;
          } catch {
            return;
          }
          setTimeout(() => poll(attempt + 1), 4000);
        };
        setTimeout(() => poll(0), 3000);
        return documentId;
      }

      // Simulate processing: uploaded → processing → ready
      patchDocument(documentId, { status: 'processing' });
      setTimeout(() => {
        patchDocument(documentId, (d) => ({
          status: 'processing',
          processing: {
            pagesProcessed: Math.max(1, Math.round((d.pages || 10) * 0.4)),
            chunksIndexed: 6,
            progress: 40,
            indexed: false,
          },
        }));
      }, 1500);
      setTimeout(() => {
        patchDocument(documentId, (d) => ({
          status: 'processing',
          processing: {
            pagesProcessed: d.pages || 10,
            chunksIndexed: 14,
            progress: 80,
            indexed: true,
          },
        }));
      }, 3500);
      setTimeout(() => {
        patchDocument(documentId, {
          status: 'ready',
          processing: { pagesProcessed: doc.pages || 10, chunksIndexed: 18, progress: 100, indexed: true },
        });
      }, 5500);

      return documentId;
    },
    [patchDocument]
  );

  // ---------------------------------------------------------------
  // Conversations
  // ---------------------------------------------------------------

  const createConversation = useCallback((documentIds = []) => {
    const conv = {
      id: generateId('conv'),
      title: 'New conversation',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      documentIds,
      scope: documentIds.length ? 'document' : 'general',
      messages: [],
    };
    setConversations((prev) => [conv, ...prev]);
    return conv;
  }, []);

  const appendMessage = useCallback((conversationId, message) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              updatedAt: new Date().toISOString(),
              title:
                c.messages.length === 0 && message.role === 'user'
                  ? message.content.slice(0, 42) + (message.content.length > 42 ? '…' : '')
                  : c.title,
              messages: [...c.messages, message],
            }
          : c
      )
    );
  }, []);

  const clearConversation = useCallback((conversationId) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === conversationId ? { ...c, messages: [], title: 'New conversation' } : c))
    );
  }, []);

  const deleteConversation = useCallback((conversationId) => {
    setConversations((prev) => prev.filter((c) => c.id !== conversationId));
  }, []);

  /**
   * Sends a user message through chatService and appends the reply.
   * Returns the assistant reply { answer, sources, followUps }.
   */
  const sendChatMessage = useCallback(
    async (conversationId, content, documentIds = []) => {
      const userMsg = {
        id: generateId('msg'),
        role: 'user',
        content,
        createdAt: new Date().toISOString(),
      };
      appendMessage(conversationId, userMsg);
      const reply = await sendMessage({ conversationId, message: content, documentIds });
      const assistantMsg = {
        id: generateId('msg'),
        role: 'assistant',
        content: reply.answer,
        sources: reply.sources || [],
        followUps: reply.followUps || [],
        createdAt: new Date().toISOString(),
      };
      appendMessage(conversationId, assistantMsg);
      return reply;
    },
    [appendMessage]
  );

  const value = {
    documents,
    conversations,
    loading,
    error,
    pageTitle,
    setPageTitle,
    renameDocument,
    removeDocument,
    refreshDocuments,
    uploadDocument,
    patchDocument,
    createConversation,
    appendMessage,
    clearConversation,
    deleteConversation,
    sendChatMessage,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
