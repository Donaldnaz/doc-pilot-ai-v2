/**
 * Mock implementations of the backend API contract.
 *
 * Every function mirrors the shape of the corresponding real endpoint
 * (see the API contract in the project README). When VITE_USE_MOCK_API is
 * false, documentService / chatService / analysisService call the real
 * endpoints instead — never these functions.
 */
import { delay } from './api';
import { mockDocuments, mockDocumentExcerpts } from '../data/mockDocuments';
import { mockConversations } from '../data/mockConversations';
import { findMockResponse } from '../data/mockChat';
import { mockAnalysisResults, mockComparisonResult } from '../data/mockAnalysis';
import { generateId } from '../utils/format';

// ---------------------------------------------------------------------------
// Documents
// ---------------------------------------------------------------------------

export function mockGetDocuments() {
  return delay(500).then(() => [...mockDocuments]);
}

export function mockGetDocument(id) {
  return delay(400).then(() => {
    const doc = mockDocuments.find((d) => d.id === id);
    if (!doc) throw new Error(`Document ${id} not found`);
    return { ...doc, excerpts: mockDocumentExcerpts[id] || [] };
  });
}

/**
 * Simulates the full future upload workflow (presigned URL → PUT to S3 →
 * complete → processing). Only the presign/complete steps are simulated;
 * no file leaves the browser.
 */
export function mockRequestUploadUrl({ fileName, contentType, fileSize }) {
  return delay(500).then(() => ({
    documentId: generateId('doc'),
    uploadUrl: `https://docpilot-uploads.s3.amazonaws.com/${encodeURIComponent(fileName)}?X-Amz-Algorithm=...`,
    status: 'pending_upload',
    _meta: { fileName, contentType, fileSize },
  }));
}

export function mockCompleteUpload({ documentId }) {
  return delay(300).then(() => ({
    documentId,
    status: 'processing',
  }));
}

export function mockDeleteDocument(id) {
  return delay(250).then(() => {
    const index = mockDocuments.findIndex((d) => d.id === id);
    if (index >= 0) mockDocuments.splice(index, 1);
    return { id, deleted: true };
  });
}

// ---------------------------------------------------------------------------
// Chat
// ---------------------------------------------------------------------------

export function mockSendMessage({ message, documentIds = [] }) {
  const docs = mockDocuments.filter((d) => documentIds.includes(d.id));
  const result = findMockResponse(message, docs);
  return delay(900 + Math.random() * 700).then(() => ({
    conversationId: generateId('conv'),
    answer: result.answer,
    sources: result.sources,
    followUps: result.followUps || [],
  }));
}

export function mockGetConversations() {
  return delay(400).then(() => [...mockConversations]);
}

// ---------------------------------------------------------------------------
// Analysis
// ---------------------------------------------------------------------------

export function mockAnalyzeDocument({ documentId, analysisType }) {
  return delay(1200 + Math.random() * 800).then(() => {
    const doc = mockDocuments.find((d) => d.id === documentId);
    const result = mockAnalysisResults[analysisType];
    if (!result) throw new Error(`Unknown analysis type: ${analysisType}`);
    return {
      documentId,
      analysisType,
      result,
    };
  });
}

export function mockCompareDocuments({ documentIds }) {
  return delay(1400 + Math.random() * 800).then(() => ({
    documentIds,
    ...mockComparisonResult,
  }));
}

// ---------------------------------------------------------------------------
// Search (keyword search over the mock excerpt store; not semantic search)
// ---------------------------------------------------------------------------

export function mockSearch(query) {
  return delay(500).then(() => {
    const q = query.toLowerCase().trim();
    if (!q) return [];
    const results = [];
    for (const [docId, excerpts] of Object.entries(mockDocumentExcerpts)) {
      const doc = mockDocuments.find((d) => d.id === docId);
      if (!doc) continue;
      if (doc.name.toLowerCase().includes(q)) {
        results.push({
          document: doc,
          page: null,
          excerpt: `Filename matches "${query}".`,
          highlight: true,
        });
      }
      for (const { page, excerpt } of excerpts) {
        if (excerpt.toLowerCase().includes(q)) {
          results.push({ document: doc, page, excerpt, highlight: false });
        }
      }
    }
    return results;
  });
}
