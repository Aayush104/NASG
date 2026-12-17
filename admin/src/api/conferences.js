import api from './axios';

const bp = (p = {}) => {
  const params = {};
  if (p.page)    params.pageNumber   = p.page;
  if (p.pageSize) params.pageSize    = p.pageSize;
  if (p.search)  params.searchTerm   = p.search;
  if (p.status)  params.statusFilter = p.status;
  if (p.sortBy) params.sortBy = p.sortBy;
  if (p.sortDirection) params.sortDirection = p.sortDirection;
  if (p.registration) params.registrationFilter = p.registration;
  return params;
};

export const getConferences    = (p)       => api.get('/conferences', { params: bp(p) }).then(r => r.data.data);
export const getConferenceById = (id)      => api.get(`/conferences/${id}`).then(r => r.data.data);
export const createConference  = (dto)     => api.post('/conferences', dto).then(r => r.data.data);
export const updateConference  = (id, dto) => api.put(`/conferences/${id}`, dto).then(r => r.data.data);
export const deleteConference  = (id)      => api.delete(`/conferences/${id}`).then(r => r.data);
export const publishConference = (id)      => api.patch(`/conferences/${id}/publish`).then(r => r.data);
export const archiveConference = (id)      => api.patch(`/conferences/${id}/archive`).then(r => r.data);
export const changeConferenceStatus = (id, status) => api.patch(`/conferences/${id}/status`, null, { params: { status } }).then(r => r.data);
