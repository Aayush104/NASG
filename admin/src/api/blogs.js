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

export const getBlogs      = (p)       => api.get('/blogs', { params: bp(p) }).then(r => r.data.data);
export const getBlogById   = (id)      => api.get(`/blogs/${id}`).then(r => r.data.data);
export const createBlog    = (dto)     => api.post('/blogs', dto).then(r => r.data.data);
export const updateBlog    = (id, dto) => api.put(`/blogs/${id}`, dto).then(r => r.data.data);
export const deleteBlog    = (id)      => api.delete(`/blogs/${id}`).then(r => r.data);
export const publishBlog   = (id)      => api.patch(`/blogs/${id}/publish`).then(r => r.data);
export const archiveBlog   = (id)      => api.patch(`/blogs/${id}/archive`).then(r => r.data);
export const changeBlogStatus = (id, status) => api.patch(`/blogs/${id}/status`, null, { params: { status } }).then(r => r.data);
