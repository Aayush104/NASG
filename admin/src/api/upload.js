import api from './axios';

/**
 * Upload a single image or document file.
 * @param {File} file - The file to upload.
 * @param {'image'|'document'} kind - Restricts the accepted file types on the API.
 * @returns {Promise<string>} The public URL of the uploaded file (e.g. /uploads/abc.jpg)
 */
export const uploadFile = async (file, kind = 'image') => {
  const form = new FormData();
  form.append('file', file);
  const res = await api.post('/upload', form, {
    params: { kind },
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.url; // "/uploads/filename.jpg"
};
