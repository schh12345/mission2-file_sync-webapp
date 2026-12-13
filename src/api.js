const API_BASE = '/api';

export function getToken() {
  return localStorage.getItem('syncmesh_token');
}

export function setToken(token) {
  if (token) localStorage.setItem('syncmesh_token', token);
  else localStorage.removeItem('syncmesh_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = new Headers(options.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  login: (username, password) =>
    request('/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  me: () => request('/me'),
  users: () => request('/users'),
  servers: () => request('/servers'),
  inspectServers: () => request('/servers/inspect'),
  folders: () => request('/folders'),
  createFolder: (name, department, user_ids) =>
    request('/folders', {
      method: 'POST',
      body: JSON.stringify({ name, department, user_ids }),
    }),
  assignFolder: (folderId, department, user_ids) =>
    request(`/folders/${folderId}/assign`, {
      method: 'PUT',
      body: JSON.stringify({ department, user_ids }),
    }),
  listFiles: (folderId) => request(`/folders/${folderId}/files`),
  uploadFile: (folderId, file) => {
    const fd = new FormData();
    fd.append('folder_id', String(folderId));
    fd.append('file', file);
    return request('/files/upload', { method: 'POST', body: fd });
  },
  deleteFile: (fileId) => request(`/files/${fileId}`, { method: 'DELETE' }),
  syncAll: () => request('/sync', { method: 'POST' }),
  downloadUrl: (fileId) => `${API_BASE}/files/${fileId}/download`,
};
