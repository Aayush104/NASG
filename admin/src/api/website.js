import api from './axios';

export const websiteQueryKey = ['website-pages'];
export const listWebsitePages = async () => (await api.get('/website')).data.data;
export const getWebsitePage = async (key) => (await api.get('/website/' + encodeURIComponent(key))).data.data;
export const saveWebsitePage = async (key, revision, content) =>
  (await api.put('/website/' + encodeURIComponent(key), { revision, content })).data.data;
export const publishWebsitePage = async (key, revision) =>
  (await api.post('/website/' + encodeURIComponent(key) + '/publish', { revision })).data.data;
export const restoreWebsitePage = async (key, revision, fromRevision) =>
  (await api.post('/website/' + encodeURIComponent(key) + '/restore', { revision, fromRevision })).data.data;
