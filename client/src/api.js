const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export const api = {
  getTasks: () => request('/tasks'),
  createTask: (payload) =>
    request('/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  updateTask: (id, payload) =>
    request(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  toggleTask: (id, payload) =>
    request(`/tasks/${id}/toggle`, { method: 'POST', body: JSON.stringify(payload) }),
  toggleSubtask: (taskId, subId) =>
    request(`/tasks/${taskId}/subtasks/${subId}/toggle`, { method: 'POST' }),
  reorderTasks: (orderedIds) =>
    request('/tasks/reorder', { method: 'PUT', body: JSON.stringify({ orderedIds }) }),
  clearCompleted: () =>
    request('/tasks/completed', { method: 'DELETE' }),
  deleteTask: (id) =>
    request(`/tasks/${id}`, { method: 'DELETE' }),

  getProfile: () => request('/profile'),
  updateProfile: (payload) =>
    request('/profile', { method: 'PATCH', body: JSON.stringify(payload) }),
  completeFocusTimer: () =>
    request('/profile/focus-complete', { method: 'POST' }),
  resetDemo: (mode) =>
    request('/profile/reset', { method: 'POST', body: JSON.stringify({ mode }) })
};
