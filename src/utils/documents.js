/** Shared document helpers used by routing, search, and citations. */

export function documentPath(id) {
  return `/documents/${encodeURIComponent(id)}`;
}

export function normalizeDocument(raw) {
  if (!raw) return raw;
  const status = raw.status || 'uploaded';
  const progress = status === 'ready' ? 100 : status === 'failed' ? 0 : status === 'processing' ? 60 : 12;
  return {
    pages: null,
    size: 0,
    uploadDate: raw.uploadDate || new Date().toISOString(),
    ...raw,
    fileType: String(raw.fileType || 'file').toLowerCase(),
    status,
    processing: raw.processing || {
      pagesProcessed: raw.pages || 0,
      chunksIndexed: 0,
      progress,
      indexed: status === 'ready',
    },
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
    failed: 'failed',
  };
  return labels[status] || String(status || 'unknown').replaceAll('_', ' ');
}

export function isUsableDocument(doc) {
  return !!doc && doc.status !== 'failed';
}
