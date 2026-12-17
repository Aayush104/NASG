import { readdir, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import pg from 'pg';

const baseUrl = (process.env.SMOKE_BASE_URL ?? 'http://127.0.0.1:3000').replace(/\/$/, '');
const username = process.env.SMOKE_USERNAME ?? 'admin';
const password = process.env.SMOKE_PASSWORD;
const marker = `node-smoke-${Date.now()}`;
const ids = {};
const uploadedFiles = [];
let token;

if (!password) throw new Error('Set SMOKE_PASSWORD before running the API smoke test.');

async function request(path, options = {}, expectedStatus = 200) {
  const headers = new Headers(options.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  const response = await fetch(`${baseUrl}${path}`, { ...options, headers });
  const contentType = response.headers.get('content-type') ?? '';
  const body = contentType.includes('application/json') ? await response.json() : await response.text();
  if (response.status !== expectedStatus) {
    throw new Error(`${options.method ?? 'GET'} ${path}: expected ${expectedStatus}, received ${response.status}: ${JSON.stringify(body)}`);
  }
  return body;
}

async function json(path, method, body, expectedStatus = 200) {
  return request(path, { method, body: JSON.stringify(body) }, expectedStatus);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function cleanup() {
  for (const file of uploadedFiles) await unlink(resolve(process.cwd(), 'storage', 'uploads', file)).catch(() => undefined);
  if (!process.env.DATABASE_URL) return;
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  try {
    if (ids.album) await pool.query('DELETE FROM "GalleryImages" WHERE "AlbumId" = $1', [ids.album]);
    const deletes = [
      ['"GalleryAlbums"', ids.album], ['"Members"', ids.member], ['"Conferences"', ids.conference],
      ['"Announcements"', ids.announcement], ['"Blogs"', ids.blog], ['"Events"', ids.event], ['"News"', ids.news],
    ];
    for (const [table, id] of deletes) if (id) await pool.query(`DELETE FROM ${table} WHERE "Id" = $1`, [id]);
    if (ids.user) await pool.query('DELETE FROM "AspNetUsers" WHERE "Id" = $1', [ids.user]);
    if (ids.membershipType) await pool.query('DELETE FROM "MembershipTypes" WHERE "Id" = $1', [ids.membershipType]);
    await pool.query('DELETE FROM "ActivityLogs" WHERE "Description" LIKE $1', [`%${marker}%`]);
  } finally {
    await pool.end();
  }
}

try {
  const health = await request('/api/health');
  assert(health.status === 'ok', 'Health endpoint did not report ok.');

  const login = await json('/api/auth/login', 'POST', { username, password });
  token = login.data?.token;
  assert(token, 'Login did not return a JWT.');
  const activeToken = token;
  token = undefined;
  await json('/api/auth/login', 'POST', { username, password: 'definitely-wrong' }, 401);
  token = activeToken;

  await request('/api/dashboard');
  await request('/api/activity');
  await request('/api/users');
  await request('/api/users/roles');
  await json('/api/news', 'POST', {}, 400);
  await request('/api/upload?kind=image', { method: 'POST' }, 400);

  const form = new FormData();
  form.set('file', new Blob([Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64')], { type: 'image/png' }), `${marker}.png`);
  const upload = await request('/api/upload?kind=image', { method: 'POST', body: form });
  assert(/^\/uploads\/[a-f0-9]{32}\.png$/i.test(upload.url), 'Upload endpoint returned an invalid path.');
  uploadedFiles.push(upload.fileName);

  const documentForm = new FormData();
  documentForm.set('file', new Blob([Buffer.from('%PDF-1.4\n%%EOF\n')], { type: 'application/pdf' }), `${marker}.pdf`);
  const documentUpload = await request('/api/upload?kind=document', { method: 'POST', body: documentForm });
  assert(/^\/uploads\/[a-f0-9]{32}\.pdf$/i.test(documentUpload.url), 'Document upload endpoint returned an invalid path.');
  uploadedFiles.push(documentUpload.fileName);

  const newsPayload = { title: marker, category: 'Test', shortDescription: 'Migration smoke test', fullContent: 'Node API news content', featuredImage: upload.url, tags: 'migration', publishDate: '2026-09-13' };
  let result = await json('/api/news', 'POST', newsPayload, 201); ids.news = result.data.id;
  await request(`/api/news/${ids.news}`);
  await json(`/api/news/${ids.news}`, 'PUT', { ...newsPayload, shortDescription: 'Updated migration smoke test' });
  await request(`/api/news/${ids.news}/publish`, { method: 'PATCH' });
  await request(`/api/news/${ids.news}/status?status=Archived`, { method: 'PATCH' });
  await request(`/api/news/${ids.news}`, { method: 'DELETE' });

  const eventPayload = { eventTitle: marker, shortDescription: 'Migration smoke test', fullContent: 'Node API event content', description: 'Event details', eventDate: '2026-12-20', eventTime: '10:30', location: 'Kathmandu', organizer: 'CRM', image: upload.url, registrationLink: 'https://example.com/register' };
  result = await json('/api/events', 'POST', eventPayload, 201); ids.event = result.data.id;
  await request(`/api/events/${ids.event}`);
  await json(`/api/events/${ids.event}`, 'PUT', { ...eventPayload, location: 'Lalitpur' });
  await request(`/api/events/${ids.event}/publish`, { method: 'PATCH' });
  await request('/api/events/upcoming');
  await request('/api/events/past');
  await request(`/api/events/${ids.event}/status?status=Archived`, { method: 'PATCH' });
  await request(`/api/events/${ids.event}`, { method: 'DELETE' });

  const blogPayload = { title: marker, slug: marker, featuredImage: upload.url, author: 'Admin', category: 'Test', tags: 'migration', content: 'Node API blog content', seoTitle: marker, seoDescription: 'Migration smoke test', publishDate: '2026-09-13' };
  result = await json('/api/blogs', 'POST', blogPayload, 201); ids.blog = result.data.id;
  await request(`/api/blogs/${ids.blog}`);
  await request(`/api/blogs/by-slug/${marker}`);
  await request(`/api/blogs/generate-slug?title=${marker}`);
  await json(`/api/blogs/${ids.blog}`, 'PUT', { ...blogPayload, content: 'Updated Node API blog content' });
  await request(`/api/blogs/${ids.blog}/publish`, { method: 'PATCH' });
  await request(`/api/blogs/${ids.blog}/archive`, { method: 'PATCH' });
  await request(`/api/blogs/${ids.blog}`, { method: 'DELETE' });

  const announcementPayload = { title: marker, description: 'Node API announcement', announcementDate: '2026-09-13', priority: 'Normal', attachmentUrl: documentUpload.url, startDate: '2026-09-13', endDate: '2026-10-13' };
  result = await json('/api/announcements', 'POST', announcementPayload, 201); ids.announcement = result.data.id;
  await request(`/api/announcements/${ids.announcement}`);
  await request('/api/announcements/active');
  await json(`/api/announcements/${ids.announcement}`, 'PUT', { ...announcementPayload, priority: 'Important' });
  await request(`/api/announcements/${ids.announcement}/publish`, { method: 'PATCH' });
  await request(`/api/announcements/${ids.announcement}/archive`, { method: 'PATCH' });
  await request(`/api/announcements/${ids.announcement}`, { method: 'DELETE' });

  const conferencePayload = { conferenceName: marker, theme: 'Migration', description: 'Node API conference', conferenceDate: '2026-12-21', conferenceTime: '11:45', venue: 'Kathmandu', organizer: 'CRM', speakers: 'Test Speaker', image: upload.url, brochureUrl: documentUpload.url, registrationLink: 'https://example.com/conference', isRegistrationOpen: false };
  result = await json('/api/conferences', 'POST', conferencePayload, 201); ids.conference = result.data.id;
  await request(`/api/conferences/${ids.conference}`);
  await json(`/api/conferences/${ids.conference}`, 'PUT', { ...conferencePayload, venue: 'Bhaktapur' });
  await request(`/api/conferences/${ids.conference}/registration?isOpen=true`, { method: 'PATCH' });
  await request(`/api/conferences/${ids.conference}/publish`, { method: 'PATCH' });
  await request(`/api/conferences/${ids.conference}/archive`, { method: 'PATCH' });
  await request(`/api/conferences/${ids.conference}`, { method: 'DELETE' });

  const albumPayload = { albumName: marker, description: 'Node API album', coverImage: upload.url, albumDate: '2026-09-13', images: [{ imageUrl: upload.url, caption: marker }] };
  result = await json('/api/gallery/albums', 'POST', albumPayload, 201); ids.album = result.data.id;
  await request(`/api/gallery/albums/${ids.album}`);
  const albumImages = await request(`/api/gallery/albums/${ids.album}/images`);
  assert(albumImages.data.length === 1, 'Album nested image was not created.');
  const firstImageId = albumImages.data[0].id;
  await request(`/api/gallery/images/${firstImageId}`);
  await json(`/api/gallery/images/${firstImageId}`, 'PUT', { albumId: ids.album, imageUrl: upload.url, caption: `${marker}-updated`, sortOrder: 1 });
  const addedImage = await json('/api/gallery/images', 'POST', { albumId: ids.album, imageUrl: upload.url, caption: `${marker}-second`, sortOrder: 0 }, 201);
  await json(`/api/gallery/albums/${ids.album}/reorder`, 'PATCH', { items: [{ imageId: firstImageId, sortOrder: 0 }, { imageId: addedImage.data.id, sortOrder: 1 }] });
  await request(`/api/gallery/images/${addedImage.data.id}`, { method: 'DELETE' });
  await json(`/api/gallery/albums/${ids.album}`, 'PUT', { ...albumPayload, description: 'Updated Node API album' });
  await request(`/api/gallery/albums/${ids.album}/publish`, { method: 'PATCH' });
  await request(`/api/gallery/albums/${ids.album}/status?status=Archived`, { method: 'PATCH' });
  await request(`/api/gallery/albums/${ids.album}`, { method: 'DELETE' });

  const types = await request('/api/membership/types');
  const membershipTypeId = types.data?.[0]?.id;
  assert(membershipTypeId, 'No selectable membership type exists.');
  const createdType = await json('/api/membership/types', 'POST', { typeName: marker, description: 'Migration smoke type', annualFee: 100, isActive: true }, 201);
  ids.membershipType = createdType.data.id;
  await request(`/api/membership/types/${ids.membershipType}`);
  await json(`/api/membership/types/${ids.membershipType}`, 'PUT', { typeName: marker, description: 'Updated migration smoke type', annualFee: 150, isActive: true });
  await request(`/api/membership/types/${ids.membershipType}`, { method: 'DELETE' });
  const memberPayload = { firstName: 'Node', middleName: '', lastName: 'Smoke', email: `${marker}@example.com`, applicationDate: '2026-09-13', phone: '9800000000', address: 'Kathmandu', membershipTypeId, documentUrl: null, paymentVoucherUrl: upload.url, application: { preferredMailingAddress: 'Professional', professionalAddress: {}, residenceAddress: {}, education: [], professionalRegistrations: [], workExperience: [], supportingDocuments: { applicationForm: false, medicalLicense: false, cvOrResume: false }, recommender: {}, certified: true } };
  result = await json('/api/membership/members/register', 'POST', memberPayload, 201); ids.member = result.data.id;
  await request(`/api/membership/members/${ids.member}`);
  await json(`/api/membership/members/${ids.member}`, 'PUT', { ...memberPayload, phone: '9811111111' });
  await request(`/api/membership/members/${ids.member}/submit`, { method: 'PATCH' });
  await json(`/api/membership/members/${ids.member}/review`, 'PATCH', { isApproved: true });
  await request(`/api/membership/members/${ids.member}/activate`, { method: 'PATCH' });
  await request(`/api/membership/members/${ids.member}/renew?newEndDate=2027-12-31`, { method: 'PATCH' });
  await request(`/api/membership/members/${ids.member}/suspend`, { method: 'PATCH' });
  await request(`/api/membership/members/${ids.member}`, { method: 'DELETE' });

  const userPayload = { fullName: `Node Smoke ${marker}`, email: `${marker}-user@example.com`, phoneNumber: '9800000000', address: 'Kathmandu', role: 'Viewer', password: 'Testpass1!', isActive: true };
  result = await json('/api/users', 'POST', userPayload, 201); ids.user = result.data.id;
  await request(`/api/users/${ids.user}`);
  await json(`/api/users/${ids.user}`, 'PUT', { fullName: `Updated Node Smoke ${marker}`, email: userPayload.email, phoneNumber: '9811111111', address: 'Lalitpur', role: 'Editor', isActive: true });
  await request(`/api/users/${ids.user}/status?active=false`, { method: 'PATCH' });
  await request(`/api/users/${ids.user}/status?active=true`, { method: 'PATCH' });
  await request(`/api/users/${ids.user}`, { method: 'DELETE' });

  await request('/swagger');
  console.log('Smoke test passed: auth, validation, upload, CRUD, status workflows, membership, dashboard, activity and Swagger.');
} finally {
  await cleanup();
}
