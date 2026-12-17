import api from './axios';

const query = (params = {}) => ({
  pageNumber: params.page || 1,
  pageSize: params.pageSize || 10,
  searchTerm: params.search || undefined,
  status: params.status === '' ? undefined : params.status,
  sortDirection: params.sortDirection || 'desc',
});

export const getUsers = (params) => api.get('/users', { params: query(params) }).then((response) => response.data.data);
export const getRoles = () => api.get('/users/roles').then((response) => response.data.data);
export const getUserById = (id) => api.get(`/users/${id}`).then((response) => response.data.data);
export const createUser = (data) => api.post('/users', data).then((response) => response.data.data);
export const updateUser = (id, data) => api.put(`/users/${id}`, data).then((response) => response.data.data);
export const changeUserStatus = (id, active) => api.patch(`/users/${id}/status`, null, { params: { active } }).then((response) => response.data);
