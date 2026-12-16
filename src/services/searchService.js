/**
 * Search service.
 * Mock mode performs keyword search over the local sample data.
 * Live mode has no dedicated search endpoint, so the library is searched
 * by filename and by asking the assistant, which returns grounded excerpts.
 */
import { USE_MOCK_API } from './api';
import { sendMessage } from './chatService';
import * as mock from './mockService';
import { resolveLibraryDocument } from '../utils/documents';

export async function searchDocuments(query, documents = []) {
  const q = String(query || '').toLowerCase().trim();
  if (!q) return { summary: null, results: [] };

  if (USE_MOCK_API) {
    const results = await mock.mockSearch(query);
    return { summary: null, results };
  }

  const nameHits = documents
    .filter((d) => d.name?.toLowerCase().includes(q))
    .map((document) => ({
      document,
      page: null,
      excerpt: `Filename matches “${query}”.`,
      highlight: true,
    }));

  let summary = null;
  let sourceHits = [];
  try {
    const reply = await sendMessage({
      conversationId: `search_${Date.now()}`,
      message: query,
      documentIds: [],
    });
    summary = reply.answer || null;
    sourceHits = (reply.sources || [])
      .filter((source) => source.excerpt || source.documentName)
      .map((source) => {
        const document = resolveLibraryDocument(source, documents) || {
          id: source.documentId || source.documentName || 'unknown',
          name: source.documentName || 'Untitled document',
          fileType: (source.documentName || 'file').split('.').pop() || 'file',
          size: 0,
          uploadDate: null,
          status: 'ready',
        };
        return {
          document,
          page: source.page,
          excerpt: source.excerpt || source.documentName,
          highlight: false,
        };
      });
  } catch (err) {
    if (nameHits.length === 0) throw err;
  }

  const seen = new Set();
  const results = [];
  for (const hit of [...nameHits, ...sourceHits]) {
    const key = `${hit.document.id}|${hit.page ?? ''}|${(hit.excerpt || '').slice(0, 96)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    results.push(hit);
  }
  return { summary, results };
}
