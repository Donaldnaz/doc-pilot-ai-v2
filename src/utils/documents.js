/** Shared document helpers used by routing, search, and citations. */

/** Statuses that can still change. Ready and failed are terminal. */
export const PREPARING_STATUSES = ['processing', 'uploaded', 'pending_upload', 'pending'];

/** How long a file can sit in a preparing status before we stop implying it is actively moving. */
export const STALE_PREPARING_MS = 10 * 60 * 1000;

export function documentPath(id) {
  return `/documents/${encodeURIComponent(id)}`;
}

/** GET /documents may be a bare array or an object that holds the array. */
export function asList(payload) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== 'object') return [];
  for (const key of ['documents', 'items', 'conversations', 'data', 'results', 'body']) {
    if (Array.isArray(payload[key])) return payload[key];
  }
  return [];
}

export function isPreparingStatus(status) {
  return PREPARING_STATUSES.includes(status);
}

/**
 * True when the library has left a file in a non-terminal status long enough
 * that a spinner would be misleading. Measured mock pipelines are left alone.
 */
export function isLongPreparing(doc, now = Date.now()) {
  if (!doc || !isPreparingStatus(doc.status)) return false;
  if (doc.processing?.measured) return false;
  const uploaded = Date.parse(doc.uploadDate || '');
  if (Number.isNaN(uploaded)) return false;
  return now - uploaded >= STALE_PREPARING_MS;
}

export function preparationMessage(doc) {
  if (!doc || !isPreparingStatus(doc.status)) return '';
  if (isLongPreparing(doc)) {
    if (doc.status === 'pending_upload') {
      return 'This file is still being prepared. The upload was never marked complete, so the library has not marked it ready. You can still ask about it.';
    }
    return 'This file is still being prepared. The library has not marked it ready. You can still ask about it while this page keeps checking.';
  }
  return 'This file is being prepared. This page checks the library for a newer status and updates when it is ready or has failed.';
}

function fileTypeFrom(raw) {
  if (raw.fileType) return String(raw.fileType).toLowerCase();
  const name = raw.fileName || raw.name || '';
  const ext = name.includes('.') ? name.split('.').pop() : '';
  if (ext && ext.length <= 5) return ext.toLowerCase();
  if (String(raw.contentType || '').includes('pdf')) return 'pdf';
  return 'file';
}

function pipelineFrom(raw, status) {
  if (raw.processing && raw.processing.measured !== false) {
    return { measured: true, ...raw.processing };
  }
  return {
    pagesProcessed: 0,
    chunksIndexed: 0,
    progress: status === 'ready' ? 100 : 0,
    indexed: status === 'ready',
    measured: false,
  };
}

export function normalizeDocument(raw) {
  if (!raw || typeof raw !== 'object') return raw;
  const status = raw.status || 'uploaded';
  return {
    pages: raw.pages ?? null,
    ...raw,
    id: raw.id || raw.documentId || raw.conversation_id,
    name: raw.name || raw.fileName || 'Untitled',
    size: Number(raw.size ?? raw.fileSize ?? 0),
    uploadDate: raw.uploadDate || raw.createdAt || raw.updatedAt || new Date().toISOString(),
    fileType: fileTypeFrom(raw),
    status,
    processing: pipelineFrom(raw, status),
  };
}

/** Match a chat/search citation back to a document in the library. */
export function resolveLibraryDocument(source, documents = []) {
  if (!source) return null;
  const direct = documents.find((d) => d.id === source.documentId);
  if (direct) return direct;
  if (source.documentName) {
    const byName = documents.find((d) => d.name === source.documentName);
    if (byName) return byName;
  }
  const match = String(source.documentId || '').match(/DOC#[0-9a-f-]{8,}/i);
  if (match) {
    const byEmbedded = documents.find((d) => d.id === match[0]);
    if (byEmbedded) return byEmbedded;
  }
  return null;
}

export function readableStatus(status) {
  const labels = {
    ready: 'ready',
    processing: 'processing',
    uploaded: 'uploaded',
    pending_upload: 'pending',
    pending: 'pending',
    failed: 'failed',
  };
  return labels[status] || String(status || 'unknown').replaceAll('_', ' ');
}

export function statusLabel(doc) {
  if (isLongPreparing(doc)) return 'still preparing';
  return readableStatus(doc?.status);
}

export function isUsableDocument(doc) {
  return !!doc && doc.status !== 'failed';
}
