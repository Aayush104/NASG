import api from './axios';

const bp = (p = {}) => {
  const params = {};
  if (p.page)    params.pageNumber   = p.page;
  if (p.pageSize) params.pageSize    = p.pageSize;
  if (p.search)  params.searchTerm   = p.search;
  if (p.status)  params.statusFilter = p.status;
  if (p.priority) params.priorityFilter = p.priority;
  if (p.sortBy) params.sortBy = p.sortBy;
  if (p.sortDirection) params.sortDirection = p.sortDirection;
  return params;
};

export const getAnnouncements    = (p)       => api.get('/announcements', { params: bp(p) }).then(r => r.data.data);
export const getAnnouncementById = (id)      => api.get(`/announcements/${id}`).then(r => r.data.data);
export const createAnnouncement  = (dto)     => api.post('/announcements', dto).then(r => r.data.data);
export const updateAnnouncement  = (id, dto) => api.put(`/announcements/${id}`, dto).then(r => r.data.data);
export const deleteAnnouncement  = (id)      => api.delete(`/announcements/${id}`).then(r => r.data);
export const publishAnnouncement = (id)      => api.patch(`/announcements/${id}/publish`).then(r => r.data);
export const archiveAnnouncement = (id)      => api.patch(`/announcements/${id}/archive`).then(r => r.data);
export const changeAnnouncementStatus = (id, status) => api.patch(`/announcements/${id}/status`, null, { params: { status } }).then(r => r.data);
