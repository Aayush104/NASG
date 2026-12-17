import api from './axios';

const bp = (p = {}) => {
  const params = {};
  if (p.page)    params.pageNumber   = p.page;
  if (p.pageSize) params.pageSize    = p.pageSize;
  if (p.search)  params.searchTerm   = p.search;
  if (p.status)  params.statusFilter = p.status;
  return params;
};

// Albums
export const getAlbums         = (p)       => api.get('/gallery/albums', { params: bp(p) }).then(r => r.data.data);
export const getAlbumById      = (id)      => api.get(`/gallery/albums/${id}`).then(r => r.data.data);
export const createAlbum       = (dto)     => api.post('/gallery/albums', dto).then(r => r.data.data);
export const updateAlbum       = (id, dto) => api.put(`/gallery/albums/${id}`, dto).then(r => r.data.data);
export const deleteAlbum       = (id)      => api.delete(`/gallery/albums/${id}`).then(r => r.data);
export const publishAlbum      = (id)      => api.patch(`/gallery/albums/${id}/publish`).then(r => r.data);
export const changeAlbumStatus = (id, status) => api.patch(`/gallery/albums/${id}/status`, null, { params: { status } }).then(r => r.data);

// Images
export const getImages         = (albumId) => api.get(`/gallery/albums/${albumId}/images`).then(r => r.data.data);
export const getImageById      = (id)      => api.get(`/gallery/images/${id}`).then(r => r.data.data);
export const addImage          = (dto)     => api.post('/gallery/images', dto).then(r => r.data.data);
export const updateImage       = (id, dto) => api.put(`/gallery/images/${id}`, dto).then(r => r.data.data);
export const deleteImage       = (id)      => api.delete(`/gallery/images/${id}`).then(r => r.data);
export const reorderImages     = (albumId, dto) => api.patch(`/gallery/albums/${albumId}/reorder`, dto).then(r => r.data);
