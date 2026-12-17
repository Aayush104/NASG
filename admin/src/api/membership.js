import api from './axios';

const bp = (p = {}) => {
  const params = {};
  if (p.page)    params.pageNumber   = p.page;
  if (p.pageSize) params.pageSize    = p.pageSize;
  if (p.search)  params.searchTerm   = p.search;
  if (p.status)  params.statusFilter = p.status;
  if (p.category) params.categoryFilter = p.category;
  if (p.sortBy) params.sortBy = p.sortBy;
  if (p.sortDirection) params.sortDirection = p.sortDirection;
  return params;
};

// Membership Types
export const getTypes        = ()         => api.get('/membership/types').then(r => r.data.data);
export const getTypeById     = (id)       => api.get(`/membership/types/${id}`).then(r => r.data.data);
export const createType      = (dto)      => api.post('/membership/types', dto).then(r => r.data.data);
export const updateType      = (id, dto)  => api.put(`/membership/types/${id}`, dto).then(r => r.data.data);
export const deleteType      = (id)       => api.delete(`/membership/types/${id}`).then(r => r.data);

// Members
export const getMembers      = (p)        => api.get('/membership/members', { params: bp(p) }).then(r => r.data.data);
export const getMemberById   = (id)       => api.get(`/membership/members/${id}`).then(r => r.data.data);
export const registerMember  = (dto)      => api.post('/membership/members/register', dto).then(r => r.data.data);
export const updateMember    = (id, dto)  => api.put(`/membership/members/${id}`, dto).then(r => r.data.data);
export const deleteMember    = (id)       => api.delete(`/membership/members/${id}`).then(r => r.data);

// Workflow
export const submitApplication = (id)      => api.patch(`/membership/members/${id}/submit`).then(r => r.data.data);
export const reviewMember      = (id, dto) => api.patch(`/membership/members/${id}/review`, dto).then(r => r.data.data);
export const activateMember    = (id)      => api.patch(`/membership/members/${id}/activate`).then(r => r.data.data);
export const renewMember       = (id, date) => api.patch(`/membership/members/${id}/renew`, null, { params: { newEndDate: date } }).then(r => r.data.data);
export const suspendMember     = (id)      => api.patch(`/membership/members/${id}/suspend`).then(r => r.data.data);
