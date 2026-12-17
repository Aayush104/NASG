import api from './axios';

const buildParams = (p = {}) => {
  const params = {};
  if (p.page)        params.pageNumber   = p.page;
  if (p.pageSize)    params.pageSize     = p.pageSize;
  if (p.search)      params.searchTerm   = p.search;
  if (p.status)      params.statusFilter = p.status;
  if (p.category)    params.categoryFilter = p.category;
  if (p.sortBy)      params.sortBy       = p.sortBy;
  if (p.sortDir)     params.sortDirection = p.sortDir;
  return params;
};

export const getNews      = (p)     => api.get('/news', { params: buildParams(p) }).then(r => r.data.data);
export const getNewsById  = (id)    => api.get(`/news/${id}`).then(r => r.data.data);
export const createNews   = (dto)   => api.post('/news', dto).then(r => r.data.data);
export const updateNews   = (id, dto) => api.put(`/news/${id}`, dto).then(r => r.data.data);
export const deleteNews   = (id)    => api.delete(`/news/${id}`).then(r => r.data);
export const publishNews  = (id)    => api.patch(`/news/${id}/publish`).then(r => r.data);
export const archiveNews  = (id)    => api.patch(`/news/${id}/archive`).then(r => r.data);
export const changeNewsStatus = (id, status) => api.patch(`/news/${id}/status`, null, { params: { status } }).then(r => r.data);
