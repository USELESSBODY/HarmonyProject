export const COMPLAINT_STATUSES = [
  'NEW', 'IN_REVIEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REJECTED'
]

export const ROLES = ['USER', 'DEPT_RESPONSIBLE', 'ADMIN']

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
