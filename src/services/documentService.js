/**
 * Document service. Mock mode serves sample data; real mode calls the
 * AWS backend through the central API layer.
 *
 * Future real workflow (not implemented yet):
 *  1. POST /documents/upload-url   → presigned S3 URL
 *  2. PUT the file to S3 via the presigned URL
 *  3. POST /documents/complete     → backend starts Bedrock KB ingestion
 *  4. GET  /documents/{id}         → poll processing status
 *  5. DELETE /documents/{id}       → remove a library file
 */
import { api, USE_MOCK_API, ApiError } from './api';
import * as mock from './mockService';
import { generateId } from '../utils/format';
import { asList } from '../utils/documents';

export async function getDocuments() {
  if (USE_MOCK_API) return mock.mockGetDocuments();
  return asList(await api.get('/documents'));
}

export async function getDocument(id) {
  if (USE_MOCK_API) return mock.mockGetDocument(id);
  return api.get(`/documents/${encodeURIComponent(id)}`);
}

/**
 * Deletes a library file on the server, then the caller may drop it locally.
 * A 404/405 means this API has no delete route — the file is still there.
 */
export async function deleteDocument(id) {
  if (USE_MOCK_API) return mock.mockDeleteDocument(id);
  try {
    return await api.delete(`/documents/${encodeURIComponent(id)}`);
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 405)) {
      throw new ApiError(
        'This library cannot delete documents yet. The file is still in your library.',
        err.status
      );
    }
    if (err instanceof ApiError && !err.status) {
      throw new ApiError(
        'The delete request did not reach the library. The file is still in your library.',
        0
      );
    }
    if (err instanceof ApiError) {
      throw new ApiError(`${err.message} The file is still in your library.`, err.status);
    }
    throw err;
  }
}

export async function requestUploadUrl({ fileName, contentType, fileSize }) {
  if (USE_MOCK_API) return mock.mockRequestUploadUrl({ fileName, contentType, fileSize });
  return api.post('/documents/upload-url', { fileName, contentType, fileSize });
}

export async function completeUpload({ documentId }) {
  if (USE_MOCK_API) return mock.mockCompleteUpload({ documentId });
  return api.post('/documents/complete', { documentId });
}

/**
 * Builds a local document record once the upload has been "accepted".
 * In real mode this record is created server-side; here we only carry it
 * through the UI.
 */
export function buildLocalDocument({ documentId, fileName, fileSize, fileType, pages = null }) {
  return {
    id: documentId,
    name: fileName,
    fileType,
    size: fileSize,
    pages,
    uploadDate: new Date().toISOString(),
    status: 'uploaded',
    processing: { pagesProcessed: 0, chunksIndexed: 0, progress: 0, indexed: false, measured: false },
  };
}

export { generateId, ApiError };
