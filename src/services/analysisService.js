/**
 * Analysis service.
 * POST /documents/{id}/analyze  → { documentId, analysisType, result }
 * POST /documents/compare        → { comparison, similarities, differences, recommendations }
 */
import { api, USE_MOCK_API } from './api';
import * as mock from './mockService';

export async function analyzeDocument({ documentId, analysisType }) {
  if (USE_MOCK_API) return mock.mockAnalyzeDocument({ documentId, analysisType });
  return api.post(`/documents/${encodeURIComponent(documentId)}/analyze`, { analysisType });
}

export async function compareDocuments({ documentIds }) {
  if (USE_MOCK_API) return mock.mockCompareDocuments({ documentIds });
  return api.post('/documents/compare', { documentIds });
}
