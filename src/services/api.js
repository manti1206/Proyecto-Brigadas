import { handleDemoRequest } from './demoFallback.js';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

let demoMode = false;

export function isDemoMode() {
  return demoMode;
}

export function setDemoMode(enabled) {
  demoMode = Boolean(enabled);
}

async function request(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const parsedBody = options.body && typeof options.body === 'string'
    ? JSON.parse(options.body)
    : options.body;

  if (demoMode) {
    return handleDemoRequest(method, path, parsedBody);
  }

  try {
    const response = await fetch(`${API_URL}${path}`, {
      headers: options.body
        ? { 'Content-Type': 'application/json', ...(options.headers || {}) }
        : options.headers,
      ...options,
    });
    return await response.json();
  } catch {
    demoMode = true;
    return handleDemoRequest(method, path, parsedBody);
  }
}

export function apiGet(path) {
  return request(path);
}

export async function apiGetSafe(path) {
  try {
    return await request(path);
  } catch {
    return { success: false, data: [] };
  }
}

export function apiPost(path, body) {
  return request(path, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function apiPut(path, body) {
  return request(path, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

export function apiDelete(path, body) {
  return request(path, {
    method: 'DELETE',
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}
