// Small wrapper around fetch for talking to the backend API.
// Base URL comes from NEXT_PUBLIC_API_URL in .env.local.

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

/**
 * @param {string} path      e.g. '/entries'
 * @param {object} options
 * @param {string} [options.method]
 * @param {object} [options.body]      sent as JSON
 * @param {FormData} [options.formData] sent as multipart (for file uploads)
 * @param {string} [options.token]     JWT, sent as Bearer
 */
export async function apiFetch(path, { method = 'GET', body, formData, token } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  // For FormData the browser sets the multipart Content-Type (with boundary) itself.
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: formData ?? (body !== undefined ? JSON.stringify(body) : undefined),
    });
  } catch {
    throw new ApiError(`Cannot reach the backend at ${API_URL}. Is it running?`, 0);
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    // non-JSON response (e.g. HTML error page)
  }

  if (!res.ok) {
    const message = data?.message || data?.error || `Request failed (${res.status})`;
    throw new ApiError(message, res.status);
  }
  return data;
}
