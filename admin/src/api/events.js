import api from './axios';

const bp = (p = {}) => {
  const params = {};
  if (p.page)    params.pageNumber   = p.page;
  if (p.pageSize) params.pageSize    = p.pageSize;
  if (p.search)  params.searchTerm   = p.search;
  if (p.status)  params.statusFilter = p.status;
  if (p.sortBy)  params.sortBy       = p.sortBy;
  if (p.sortDirection) params.sortDirection = p.sortDirection;
  return params;
};

export const getEvents      = (p)       => api.get('/events', { params: bp(p) }).then(r => r.data.data);
export const getEventById   = (id)      => api.get(`/events/${id}`).then(r => r.data.data);
export const createEvent    = (dto)     => api.post('/events', dto).then(r => r.data.data);
export const updateEvent    = (id, dto) => api.put(`/events/${id}`, dto).then(r => r.data.data);
export const deleteEvent    = (id)      => api.delete(`/events/${id}`).then(r => r.data);
export const publishEvent   = (id)      => api.patch(`/events/${id}/publish`).then(r => r.data);
export const archiveEvent   = (id)      => api.patch(`/events/${id}/archive`).then(r => r.data);
export const changeEventStatus = (id, status) => api.patch(`/events/${id}/status`, null, { params: { status } }).then(r => r.data);
