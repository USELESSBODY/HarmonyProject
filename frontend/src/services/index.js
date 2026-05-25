import api from './api'

// ── Auth ──────────────────────────────────────────────────────────────────
export const authService = {
  login:    (data) => api.post('/auth/login', data).then(r => r.data),
  register: (data) => api.post('/auth/register', data).then(r => r.data),
  me:       ()     => api.get('/auth/me').then(r => r.data),
}

// ── Employees ─────────────────────────────────────────────────────────────
export const employeeService = {
  getAll:    ()       => api.get('/employees').then(r => r.data),
  getById:   (id)     => api.get(`/employees/${id}`).then(r => r.data),
  create:    (data)   => api.post('/employees', data).then(r => r.data),
  update:    (id, data) => api.put(`/employees/${id}`, data).then(r => r.data),
  delete:    (id)     => api.delete(`/employees/${id}`),
}

// ── Departments ───────────────────────────────────────────────────────────
export const departmentService = {
  getAll:  ()         => api.get('/departments').then(r => r.data),
  getById: (id)       => api.get(`/departments/${id}`).then(r => r.data),
  create:  (data)     => api.post('/departments', data).then(r => r.data),
  update:  (id, data) => api.put(`/departments/${id}`, data).then(r => r.data),
  delete:  (id)       => api.delete(`/departments/${id}`),
}

// ── Assets ────────────────────────────────────────────────────────────────
export const assetService = {
  getAll:        ()         => api.get('/assets').then(r => r.data),
  getMine:       ()         => api.get('/assets/my').then(r => r.data),
  getByEmployee: (id)       => api.get(`/assets/employee/${id}`).then(r => r.data),
  getById:       (id)       => api.get(`/assets/${id}`).then(r => r.data),
  create:        (data)     => api.post('/assets', data).then(r => r.data),
  update:        (id, data) => api.put(`/assets/${id}`, data).then(r => r.data),
  delete:        (id)       => api.delete(`/assets/${id}`),
}

// ── Complaints ────────────────────────────────────────────────────────────
export const complaintService = {
  getAll:       ()           => api.get('/complaints').then(r => r.data),
  getMine:      ()           => api.get('/complaints/my').then(r => r.data),
  getById:      (id)         => api.get(`/complaints/${id}`).then(r => r.data),
  create:       (data)       => api.post('/complaints', data).then(r => r.data),
  updateStatus: (id, status) => api.patch(`/complaints/${id}/status`, { status }).then(r => r.data),
  addComment:   (id, msg)    => api.post(`/complaints/${id}/comments`, { message: msg }).then(r => r.data),
  delete:       (id)         => api.delete(`/complaints/${id}`),
}

// ── Reports ───────────────────────────────────────────────────────────────
export const reportService = {
  generate: (params) => api.get('/reports/complaints', {
    params,
    responseType: 'blob'
  }).then(r => r.data),
}
