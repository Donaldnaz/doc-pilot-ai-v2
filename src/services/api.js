/**
 * Central HTTP layer for the future AWS backend (API Gateway).
 *
 * IMPORTANT: never put AWS credentials in frontend code or env files.
 * The backend (Lambda via API Gateway) holds all AWS access; the frontend
 * only talks to VITE_API_BASE_URL.
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export { BASE_URL };

export const USE_MOCK_API =
  (import.meta.env.VITE_USE_MOCK_API ?? 'true').toLowerCase() === 'true';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(method, path, body) {
  if (!BASE_URL) {
    throw new ApiError(
      'API base URL is not configured. Set VITE_API_BASE_URL and VITE_USE_MOCK_API=false to use the real backend.',
      0
    );
  }
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(body ? {} : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch (err) {
    throw new ApiError(`Network error reaching the API: ${err.message}`, 0);
  }
  if (!response.ok) {
    let detail = response.statusText;
    try {
      const data = await response.json();
      detail = data.message || data.error || detail;
    } catch {
      /* ignore body parse errors */
    }
    throw new ApiError(`API request failed (${response.status}): ${detail}`, response.status);
  }
  if (response.status === 204) return null;
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    throw new ApiError(`API request failed (${response.status}): response was not JSON`, response.status);
  }
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  delete: (path) => request('DELETE', path),
};

/** Small artificial delay used by the mock services for realistic loading states. */
export function delay(ms = 600) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
