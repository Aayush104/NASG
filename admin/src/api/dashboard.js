import api from './axios';

export const getDashboard = () => api.get('/dashboard').then((response) => response.data.data);
