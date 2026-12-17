import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import { Icon } from '../../components/ui/Icons';

// Dynamic API imports based on type
import * as newsApi from '../../api/news';
import * as eventsApi from '../../api/events';
import * as blogsApi from '../../api/blogs';
import * as announcementsApi from '../../api/announcements';
import * as conferencesApi from '../../api/conferences';
import { uploadFile } from '../../api/upload';
import { mediaUrl } from '../../utils/mediaUrl';

const CONFIG = {
  news: {
    singular: 'News article', icon: 'file', accent: 'blue',
    helper: 'Publish newsroom updates, stories and notices.',
    metaLabel: 'Category',
    getAll: p => newsApi.getNews(p),
    create: dto => newsApi.createNews(dto),
    update: (id, dto) => newsApi.updateNews(id, dto),
    remove: id => newsApi.deleteNews(id),
    publish: id => newsApi.publishNews(id),
    archive: id => newsApi.archiveNews(id),
    changeStatus: (id, status) => newsApi.changeNewsStatus(id, status),
    idKey: 'newsId',
    defaultForm: () => ({
      title: '', category: '', shortDescription: '', fullContent: '',
      featuredImage: '', tags: '', publishDate: '', status: 'Draft',
    }),
  },
  events: {
    singular: 'Event', icon: 'calendar', accent: 'violet',
    helper: 'Manage upcoming and past events in one place.',
    metaLabel: 'Location',
    getAll: p => eventsApi.getEvents(p),
    create: dto => eventsApi.createEvent(dto),
    update: (id, dto) => eventsApi.updateEvent(id, dto),
    remove: id => eventsApi.deleteEvent(id),
    publish: id => eventsApi.publishEvent(id),
    archive: id => eventsApi.archiveEvent(id),
    changeStatus: (id, status) => eventsApi.changeEventStatus(id, status),
    idKey: 'eventId',
    defaultForm: () => ({
      eventTitle: '', shortDescription: '', fullContent: '', eventDate: '', eventTime: '',
      location: '', organizer: '', image: '', registrationLink: '', status: 'Draft',
    }),
  },
  blogs: {
    singular: 'Blog post', icon: 'spark', accent: 'yellow',
    helper: 'Create, manage, and publish blogs.',
    metaLabel: 'Author',
    getAll: p => blogsApi.getBlogs(p),
    create: dto => blogsApi.createBlog(dto),
    update: (id, dto) => blogsApi.updateBlog(id, dto),
    remove: id => blogsApi.deleteBlog(id),
    publish: id => blogsApi.publishBlog(id),
    archive: id => blogsApi.archiveBlog(id),
    changeStatus: (id, status) => blogsApi.changeBlogStatus(id, status),
    idKey: 'blogId',
    defaultForm: () => ({
      title: '', slug: '', featuredImage: '', author: '', category: '',
      tags: '', content: '', seoTitle: '', seoDescription: '', publishDate: '', status: 'Draft',
    }),
  },
  announcements: {
    singular: 'Announcement', icon: 'bell', accent: 'rose',
    helper: 'Publish and manage site-wide announcements for your members.',
    metaLabel: 'Priority',
    getAll: p => announcementsApi.getAnnouncements(p),
    create: dto => announcementsApi.createAnnouncement(dto),
    update: (id, dto) => announcementsApi.updateAnnouncement(id, dto),
    remove: id => announcementsApi.deleteAnnouncement(id),
    publish: id => announcementsApi.publishAnnouncement(id),
    archive: id => announcementsApi.archiveAnnouncement(id),
    changeStatus: (id, status) => announcementsApi.changeAnnouncementStatus(id, status),
    idKey: 'announcementId',
    defaultForm: () => ({
      title: '', description: '', announcementDate: '', priority: 'Normal',
      attachmentUrl: '', startDate: '', endDate: '', status: 'Draft',
    }),
  },
  conferences: {
    singular: 'Conference', icon: 'calendar', accent: 'green',
    helper: 'Plan, publish, and manage conferences and their registrations.',
    metaLabel: 'Venue',
    getAll: p => conferencesApi.getConferences(p),
    create: dto => conferencesApi.createConference(dto),
    update: (id, dto) => conferencesApi.updateConference(id, dto),
    remove: id => conferencesApi.deleteConference(id),
    publish: id => conferencesApi.publishConference(id),
    archive: id => conferencesApi.archiveConference(id),
    changeStatus: (id, status) => conferencesApi.changeConferenceStatus(id, status),
    idKey: 'conferenceId',
    defaultForm: () => ({
      conferenceName: '', theme: '', description: '', conferenceDate: '', conferenceTime: '',
      venue: '', organizer: '', speakers: '', image: '', brochureUrl: '',
      registrationLink: '', isRegistrationOpen: false, status: 'Draft',
    }),
  },
};

function statusClass(status) {
  return `status-${String(status ?? '').toLowerCase().replace(/\s+/g, '-')}`;
}

function FileUploadField({ label, field, formData, onChange, kind = 'image' }) {
  const value = formData[field];
  const selectedFile = value instanceof File ? value : null;
  const existingUrl = typeof value === 'string' && value ? mediaUrl(value) : null;
  const accept = kind === 'document' ? '.pdf,.doc,.docx' : 'image/jpeg,image/png,image/gif,image/webp';
  const [previewUrl, setPreviewUrl] = useState(existingUrl);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(existingUrl);
      return undefined;
    }
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile, existingUrl]);

  return (
    <div className={`field full file-upload-control${label ? '' : ' embedded'}`}>
      {label && <label>{label}</label>}
      <label className={`file-drop-zone${previewUrl && kind === 'image' ? ' has-preview' : ''}`}>
        <input type="file" accept={accept} onChange={e => onChange(field, e.target.files?.[0] ?? '')} />
        {previewUrl && kind === 'image' ? (
          <img className="file-preview" src={previewUrl} alt="Selected upload preview" />
        ) : (
          <span className="file-upload-icon"><Icon name="upload" /></span>
        )}
        <strong>{selectedFile ? selectedFile.name : previewUrl ? 'Change featured image' : kind === 'document' ? 'Upload document' : 'Upload Featured Image'}</strong>
        <small>{kind === 'document' ? 'PDF, DOC or DOCX (max. 20 MB)' : 'PNG, JPG, WEBP or GIF (max. 5 MB)'}</small>
        <span className="file-browse">Browse Files</span>
      </label>
    </div>
  );
}

// ── Per-type Form Fields ────────────────────────────────────────────────────────
function NewsFields({ formData, onChange }) {
  return (
    <>
      <div className="field full">
        <label>Title *</label>
        <input className="input" required value={formData.title} onChange={e => onChange('title', e.target.value)} placeholder="Enter a clear title" />
      </div>
      <div className="field">
        <label>Category *</label>
        <input className="input" required value={formData.category} onChange={e => onChange('category', e.target.value)} placeholder="e.g. Technology, Finance" />
      </div>
      <div className="field">
        <label>Publish Date</label>
        <input className="input" type="datetime-local" value={formData.publishDate} onChange={e => onChange('publishDate', e.target.value)} />
      </div>
      <div className="field full">
        <label>Short Description *</label>
        <textarea className="textarea" required value={formData.shortDescription} onChange={e => onChange('shortDescription', e.target.value)} placeholder="A concise summary (max 500 characters)" maxLength={500} />
      </div>
      <div className="field full">
        <label>Full Content *</label>
        <textarea className="textarea" style={{ minHeight: 130 }} required value={formData.fullContent} onChange={e => onChange('fullContent', e.target.value)} placeholder="Write the full article content here…" />
      </div>
      <FileUploadField label="Featured Image" field="featuredImage" formData={formData} onChange={onChange} />
      <div className="field">
        <label>Tags</label>
        <input className="input" value={formData.tags} onChange={e => onChange('tags', e.target.value)} placeholder="Comma-separated tags" />
      </div>
    </>
  );
}

function EventFields({ formData, onChange }) {
  return (
    <div className="event-form-fields">
      <div className="field full">
        <label>Title <em>*</em></label>
        <input className="input" required value={formData.eventTitle ?? ''} onChange={e => onChange('eventTitle', e.target.value)} placeholder="e.g. Association Launches 2026 Fellowship Program" />
      </div>
      <div className="field full">
        <label>Location <em>*</em></label>
        <input className="input" required value={formData.location ?? ''} onChange={e => onChange('location', e.target.value)} placeholder="Enter location" />
      </div>
      <div className="field full">
        <label>Organizer <em>*</em></label>
        <input className="input" required value={formData.organizer ?? ''} onChange={e => onChange('organizer', e.target.value)} placeholder="Enter organizer" />
      </div>
      <div className="field full">
        <label>Registration Link</label>
        <input className="input" type="url" value={formData.registrationLink ?? ''} onChange={e => onChange('registrationLink', e.target.value)} placeholder="Enter link" />
      </div>
      <div className="event-form-row">
        <div className="field">
          <label>Date</label>
          <input className="input" type="date" required value={formData.eventDate ?? ''} onChange={e => onChange('eventDate', e.target.value)} />
        </div>
        <div className="field">
          <label>Time</label>
          <input className="input" type="time" value={formData.eventTime ? String(formData.eventTime).slice(0, 5) : ''} onChange={e => onChange('eventTime', e.target.value)} />
        </div>
      </div>
      <div className="field full">
        <label>Short Description</label>
        <textarea className="textarea event-short-copy" maxLength={500} value={formData.shortDescription ?? ''} onChange={e => onChange('shortDescription', e.target.value)} placeholder="A one or two sentence summary..." />
      </div>
      <div className="field full">
        <label>Full Content <em>*</em></label>
        <textarea className="textarea event-full-copy" required value={formData.fullContent ?? formData.description ?? ''} onChange={e => onChange('fullContent', e.target.value)} placeholder="Write the full event content..." />
      </div>
      <div className="field full event-upload-field">
        <label>Upload File</label>
        <FileUploadField label="" field="image" formData={formData} onChange={onChange} />
      </div>
    </div>
  );
}

function BlogFields({ formData, onChange }) {
  const handleTitle = (val) => {
    onChange('title', val);
    if (!formData.slug || formData.slug === slugify(formData.title)) {
      onChange('slug', slugify(val));
    }
  };
  return (
    <div className="cms-drawer-fields blog-drawer-fields">
      <section className="drawer-form-card">
        <p className="drawer-card-title">Post Details</p>
        <div className="field full"><label>Blog Title <em>*</em></label><input className="input" required value={formData.title ?? ''} onChange={e => handleTitle(e.target.value)} placeholder="Introducing Our New Member Dashboard" /></div>
        <div className="field full"><label>Slug <em>*</em></label><div className="slug-input"><span>/</span><input required value={formData.slug ?? ''} onChange={e => onChange('slug', e.target.value)} placeholder="introducing-new-member-dashboard" /></div></div>
      </section>
      <section className="drawer-form-card">
        <p className="drawer-card-title">Content</p>
        <div className="field full"><label>Full Content <em>*</em></label><textarea className="textarea drawer-full-content" required value={formData.content ?? ''} onChange={e => onChange('content', e.target.value)} placeholder="Write the full blog content..." /></div>
      </section>
      <section className="drawer-form-card">
        <p className="drawer-card-title">Search Engine Optimization</p>
        <div className="field full"><label>SEO Title</label><input className="input" maxLength={200} value={formData.seoTitle ?? ''} onChange={e => onChange('seoTitle', e.target.value)} placeholder="SEO optimized page title" /><small>{(formData.seoTitle ?? '').length}/200 characters</small></div>
        <div className="field full"><label>SEO Description</label><textarea className="textarea drawer-seo-description" maxLength={500} value={formData.seoDescription ?? ''} onChange={e => onChange('seoDescription', e.target.value)} placeholder="Meta description for search engines" /><small>{(formData.seoDescription ?? '').length}/500 characters</small></div>
      </section>
      <section className="drawer-form-card">
        <p className="drawer-card-title">Featured Image</p>
        <FileUploadField label="" field="featuredImage" formData={formData} onChange={onChange} />
      </section>
      <section className="drawer-form-card">
        <p className="drawer-card-title">Post Meta</p>
        <div className="field full"><label>Author <em>*</em></label><input className="input" required value={formData.author ?? ''} onChange={e => onChange('author', e.target.value)} placeholder="Author name" /></div>
        <div className="field full"><label>Category <em>*</em></label><input className="input" required value={formData.category ?? ''} onChange={e => onChange('category', e.target.value)} placeholder="Product" /></div>
        <div className="field full"><label>Tags</label><input className="input" value={formData.tags ?? ''} onChange={e => onChange('tags', e.target.value)} placeholder="Add tags separated by commas" /></div>
      </section>
      <section className="drawer-form-card">
        <p className="drawer-card-title">Publish</p>
        <div className="field full"><label>Publish Date</label><input className="input" type="date" value={formData.publishDate ?? ''} onChange={e => onChange('publishDate', e.target.value)} /></div>
      </section>
    </div>
  );
}

function AnnouncementFields({ formData, onChange }) {
  return (
    <div className="cms-drawer-fields announcement-drawer-fields">
      <section className="drawer-form-card">
        <p className="drawer-card-title">Announcement Content</p>
        <div className="field full"><label>Title <em>*</em></label><input className="input" required value={formData.title ?? ''} onChange={e => onChange('title', e.target.value)} placeholder="e.g. Scheduled Maintenance - 14 Sep 2026" /></div>
        <div className="field full"><label>Description <em>*</em></label><textarea className="textarea announcement-description" required maxLength={2000} value={formData.description ?? ''} onChange={e => onChange('description', e.target.value)} placeholder="Write the full announcement message here. Be clear and concise - this will appear directly on your website." /><small>{(formData.description ?? '').length}/2000 characters</small></div>
      </section>
      <section className="drawer-form-card">
        <p className="drawer-card-title">Attachment</p>
        <FileUploadField label="" field="attachmentUrl" formData={formData} onChange={onChange} kind="document" />
      </section>
      <section className="drawer-form-card">
        <p className="drawer-card-title">Publish</p>
        <div className="field full"><label>Announcement Date <em>*</em></label><input className="input" type="date" required value={formData.announcementDate ?? ''} onChange={e => onChange('announcementDate', e.target.value)} /></div>
        <div className="drawer-date-row"><div className="field"><label>Start Date</label><input className="input" type="date" value={formData.startDate ?? ''} onChange={e => onChange('startDate', e.target.value)} /></div><div className="field"><label>End Date</label><input className="input" type="date" min={formData.startDate || undefined} value={formData.endDate ?? ''} onChange={e => onChange('endDate', e.target.value)} /></div></div>
      </section>
      <section className="drawer-form-card">
        <p className="drawer-card-title">Priority Level</p>
        <p className="drawer-card-helper">Sets the visual weight and urgency shown on site.</p>
        <div className="priority-options">
          {['Normal', 'Important', 'Urgent'].map(priority => <label className={formData.priority === priority ? 'selected' : ''} key={priority}><input type="radio" name="announcementPriority" checked={formData.priority === priority} onChange={() => onChange('priority', priority)} /><span><strong>{priority}</strong><small>{priority === 'Normal' ? 'Routine update or info' : priority === 'Important' ? 'Needs member attention' : 'Immediate action required'}</small></span></label>)}
        </div>
      </section>
    </div>
  );
}

function ConferenceFields({ formData, onChange }) {
  return (
    <>
      <div className="field full">
        <label>Conference Name *</label>
        <input className="input" required value={formData.conferenceName} onChange={e => onChange('conferenceName', e.target.value)} placeholder="Full conference name" />
      </div>
      <div className="field full">
        <label>Theme *</label>
        <input className="input" required value={formData.theme} onChange={e => onChange('theme', e.target.value)} placeholder="Conference theme or tagline" />
      </div>
      <div className="field full">
        <label>Description *</label>
        <textarea className="textarea" required value={formData.description} onChange={e => onChange('description', e.target.value)} placeholder="Conference overview…" />
      </div>
      <div className="field">
        <label>Date *</label>
        <input className="input" type="date" required value={formData.conferenceDate} onChange={e => onChange('conferenceDate', e.target.value)} />
      </div>
      <div className="field">
        <label>Time</label>
        <input className="input" type="time" value={formData.conferenceTime} onChange={e => onChange('conferenceTime', e.target.value)} />
      </div>
      <div className="field">
        <label>Venue *</label>
        <input className="input" required value={formData.venue} onChange={e => onChange('venue', e.target.value)} placeholder="Venue name and city" />
      </div>
      <div className="field">
        <label>Organizer *</label>
        <input className="input" required value={formData.organizer} onChange={e => onChange('organizer', e.target.value)} placeholder="Organizer name" />
      </div>
      <div className="field full">
        <label>Speakers</label>
        <input className="input" value={formData.speakers} onChange={e => onChange('speakers', e.target.value)} placeholder="Comma-separated speaker names" />
      </div>
      <FileUploadField label="Conference Image" field="image" formData={formData} onChange={onChange} />
      <FileUploadField label="Brochure" field="brochureUrl" formData={formData} onChange={onChange} kind="document" />
      <div className="field">
        <label>Registration Link</label>
        <input className="input" type="url" value={formData.registrationLink} onChange={e => onChange('registrationLink', e.target.value)} placeholder="https://…" />
      </div>
      <div className="field">
        <label>Registration Open?</label>
        <select className="input" value={formData.isRegistrationOpen ? 'true' : 'false'} onChange={e => onChange('isRegistrationOpen', e.target.value === 'true')}>
          <option value="false">Closed</option>
          <option value="true">Open</option>
        </select>
      </div>
    </>
  );
}

const FORM_FIELDS = {
  news: NewsFields,
  events: EventFields,
  blogs: BlogFields,
  announcements: AnnouncementFields,
  conferences: ConferenceFields,
};

function slugify(str) {
  return str.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');
}

function dateForInput(value, includeTime = false) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = number => String(number).padStart(2, '0');
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return includeTime ? `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}` : day;
}

// ── Portal Modal — renders at document.body for true full-page blur ──────────
function Modal({ title, subtitle, onClose, children, footer, wide, drawer = false }) {
  // Lock body scroll while open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  return createPortal(
    <div
      className="modal-layer open"
      onClick={e => e.target === e.currentTarget && onClose()}
      role="presentation"
    >
      <section
        className={`modal-card${drawer ? ' event-drawer' : ''}`}
        style={wide ? { width: 'min(100%, 680px)' } : undefined}
        role="dialog"
        aria-modal="true"
      >
        <header className="modal-head">
          <div>
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </header>
        <div className="modal-body">{children}</div>
        {footer && <footer className="modal-footer">{footer}</footer>}
      </section>
    </div>,
    document.body
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function ContentPage({ type }) {
  const cfg = CONFIG[type];
  const isEvents = type === 'events';
  const isBlogs = type === 'blogs';
  const isAnnouncements = type === 'announcements';
  const isConferences = type === 'conferences';
  const isFigmaContent = isEvents || isBlogs || isAnnouncements || isConferences;
  const navigate = useNavigate();
  const location = useLocation();
  const ctx = useOutletContext();
  const notify = ctx?.notify ?? (() => {});

  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [eventView, setEventView] = useState('upcoming');
  const [eventSort, setEventSort] = useState('eventdate-desc');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [registrationFilter, setRegistrationFilter] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [actionMenu, setActionMenu] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(isFigmaContent ? 25 : 10);

  // Modal state
  const [modal, setModal] = useState(null); // null | { mode: 'create'|'edit'|'delete', item?: obj }
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const getId = (item) => item.id ?? item[cfg.idKey] ?? item.newsId ?? item.eventId ?? item.blogId ?? item.announcementId ?? item.conferenceId;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, pageSize };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      if (isEvents) {
        const [sortBy, sortDirection] = eventSort.split('-');
        params.sortBy = sortBy;
        params.sortDirection = sortDirection;
      }
      if (isBlogs) {
        const [sortBy, sortDirection] = eventSort.split('-');
        params.sortBy = sortBy;
        params.sortDirection = sortDirection;
        if (categoryFilter) params.category = categoryFilter;
      }
      if (isAnnouncements) {
        const [sortBy, sortDirection] = eventSort.split('-');
        params.sortBy = sortBy === 'publishdate' ? 'date' : sortBy;
        params.sortDirection = sortDirection;
        if (priorityFilter) params.priority = priorityFilter;
      }
      if (isConferences) {
        const [rawSortBy, sortDirection] = eventSort.split('-');
        params.sortBy = rawSortBy === 'publishdate' || rawSortBy === 'eventdate' ? 'date' : rawSortBy === 'title' ? 'name' : rawSortBy;
        params.sortDirection = sortDirection;
        if (registrationFilter) params.registration = registrationFilter;
      }
      const data = await cfg.getAll(params);
      const arr = data?.items ?? data?.data ?? (Array.isArray(data) ? data : []);
      setItems(arr);
      setTotalCount(data?.totalCount ?? arr.length);
    } catch (e) {
      console.error(e);
      setItems([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, [type, page, pageSize, search, statusFilter, eventSort, categoryFilter, priorityFilter, registrationFilter, isEvents, isBlogs, isAnnouncements, isConferences]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [search, statusFilter, eventSort, categoryFilter, priorityFilter, registrationFilter, pageSize, type]);
  useEffect(() => {
    setModal(null);
    setActionMenu(null);
    setSelectedIds([]);
    setFormData({});
  }, [type]);
  useEffect(() => {
    if (!actionMenu) return undefined;
    const close = () => setActionMenu(null);
    document.addEventListener('click', close);
    window.addEventListener('resize', close);
    window.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('click', close);
      window.removeEventListener('resize', close);
      window.removeEventListener('scroll', close, true);
    };
  }, [actionMenu]);

  const openCreate = () => {
    setFormData(cfg.defaultForm());
    setModal({ mode: 'create' });
  };

  const openEdit = (item) => {
    // Map entity fields back to form fields
    const next = { ...cfg.defaultForm(), ...item };
    if ('publishDate' in next) next.publishDate = dateForInput(next.publishDate, type === 'news');
    if ('eventDate' in next) next.eventDate = dateForInput(next.eventDate);
    if ('announcementDate' in next) next.announcementDate = dateForInput(next.announcementDate);
    if ('startDate' in next) next.startDate = dateForInput(next.startDate);
    if ('endDate' in next) next.endDate = dateForInput(next.endDate);
    if ('conferenceDate' in next) next.conferenceDate = dateForInput(next.conferenceDate);
    setFormData(next);
    setModal({ mode: 'edit', item });
  };

  const openDelete = (item) => {
    setDeleteTarget(item);
    setModal({ mode: 'delete', item });
  };

  const handleFieldChange = (key, value) => {
    setFormData(f => ({ ...f, [key]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Files are uploaded first; content records only persist the returned, local media URL.
      const payload = { ...formData };
      if (modal.mode === 'create') payload.status = 'Draft';
      else delete payload.status;
      if (isEvents) delete payload.description;
      for (const [key, value] of Object.entries(payload)) {
        if (value instanceof File) {
          const kind = ['attachmentUrl', 'brochureUrl'].includes(key) ? 'document' : 'image';
          payload[key] = await uploadFile(value, kind);
        } else if (value === '') {
          payload[key] = null;
        }
      }

      if (modal.mode === 'create') {
        await cfg.create(payload);
        notify(`${cfg.singular} created.`);
      } else {
        await cfg.update(getId(modal.item), payload);
        notify(`${cfg.singular} updated.`);
      }
      setModal(null);
      load();
    } catch (err) {
      notify(err?.response?.data?.message ?? 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await cfg.remove(getId(deleteTarget));
      notify(`${cfg.singular} deleted.`);
      setModal(null);
      load();
    } catch (err) {
      notify(err?.response?.data?.message ?? 'Delete failed.');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async (item) => {
    try {
      await cfg.publish(getId(item));
      notify(`${cfg.singular} published.`);
      load();
    } catch (err) {
      notify(err?.response?.data?.message ?? 'Publish failed.');
    }
  };

  useEffect(() => {
    if (!location.state?.create) return;
    openCreate();
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate, type]);

  const handleStatusChange = async (item, status) => {
    try {
      if (cfg.changeStatus) await cfg.changeStatus(getId(item), status);
      else if (status === 'Published') await cfg.publish(getId(item));
      else if (status === 'Archived') await cfg.archive(getId(item));
      notify(`${cfg.singular} moved to ${status}.`);
      setActionMenu(null);
      load();
    } catch (err) {
      notify(err?.response?.data?.message ?? 'Status update failed.');
    }
  };

  const openActionMenu = (event, item) => {
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    setActionMenu({
      item,
      top: rect.bottom + 6,
      left: Math.max(8, Math.min(window.innerWidth - 188, rect.right - 180)),
    });
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const FieldsComponent = FORM_FIELDS[type];
  const visibleItems = isEvents ? items.filter(item => eventView === 'upcoming' ? new Date(item.eventDate) >= new Date(new Date().toDateString()) : new Date(item.eventDate) < new Date(new Date().toDateString())) : items;
  const hasActiveFilters = Boolean(search.trim() || statusFilter || categoryFilter || priorityFilter || registrationFilter);
  const filterControlsDisabled = !loading && totalCount === 0 && !hasActiveFilters;
  const availableCategories = [...new Set(items.map(item => item.category).filter(Boolean))];
  const visibleIds = visibleItems.map(getId);
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every(id => selectedIds.includes(id));
  const tableColumnCount = isEvents || isBlogs ? 8 : isAnnouncements || isConferences ? 7 : 4;
  const paginationPages = totalPages <= 5
    ? Array.from({ length: totalPages }, (_, index) => index + 1)
    : [1, 2, 'ellipsis', totalPages - 1, totalPages];

  useEffect(() => {
    if (!loading && totalCount > 0 && page > totalPages) setPage(totalPages);
  }, [loading, page, totalCount, totalPages]);

  // Wide modal for types with many fields
  const wideModal = type === 'conferences';

  const statusActionsFor = item => {
    if (item.status === 'Published') {
      return [
        { label: 'Move to Draft', status: 'Draft', icon: 'edit' },
        { label: 'Archive', status: 'Archived', icon: 'archive' },
      ];
    }
    if (item.status === 'Archived') {
      return [
        { label: 'Publish', status: 'Published', icon: 'check' },
        { label: 'Move to Draft', status: 'Draft', icon: 'edit' },
      ];
    }
    return [
      { label: 'Publish', status: 'Published', icon: 'check' },
      { label: 'Archive', status: 'Archived', icon: 'archive' },
    ];
  };

  if (isBlogs && modal && (modal.mode === 'create' || modal.mode === 'edit')) {
    return (
      <div className="blog-editor-page page-enter">
        <header className="blog-editor-heading">
          <button className="editor-back-button" type="button" onClick={() => setModal(null)} aria-label="Back to Blogs" title="Back to Blogs"><Icon name="arrow" /></button>
          <div><h1>{modal.mode === 'create' ? 'Create Blogs' : 'Edit Blog'}</h1><p>Create, manage, and publish blogs.</p></div>
        </header>
        <form className="blog-editor-form" onSubmit={handleSave}>
          <div className="blog-editor-layout">
            <BlogFields formData={formData} onChange={handleFieldChange} />
          </div>
          <footer className="blog-editor-footer">
            <button className="button" type="button" onClick={() => setModal(null)}>Discard</button>
            <button className="button primary" type="submit" disabled={saving}>{saving ? 'Saving…' : modal.mode === 'create' ? 'Create Blog' : 'Save Changes'}</button>
          </footer>
        </form>
      </div>
    );
  }

  if (isAnnouncements && modal && (modal.mode === 'create' || modal.mode === 'edit')) {
    return (
      <div className="announcement-editor-page page-enter">
        <header className="announcement-editor-heading">
          <button className="editor-back-button" type="button" onClick={() => setModal(null)} aria-label="Back to Announcements" title="Back to Announcements"><Icon name="arrow" /></button>
          <div><h1>{modal.mode === 'create' ? 'Create Announcement' : 'Edit Announcement'}</h1><p>This will be displayed to members across your website.</p></div>
        </header>
        <form className="announcement-editor-form" onSubmit={handleSave}>
          <div className="announcement-editor-layout">
            <AnnouncementFields formData={formData} onChange={handleFieldChange} />
          </div>
          <footer className="announcement-editor-footer">
            <button className="button" type="button" onClick={() => setModal(null)}>Discard</button>
            <button className="button primary" type="submit" disabled={saving}>{saving ? 'Saving…' : modal.mode === 'create' ? 'Create Announcement' : 'Save Changes'}</button>
          </footer>
        </form>
      </div>
    );
  }

  if (isConferences && modal && (modal.mode === 'create' || modal.mode === 'edit')) {
    return (
      <div className="conference-editor-page page-enter">
        <header className="conference-editor-heading">
          <button className="editor-back-button" type="button" onClick={() => setModal(null)} aria-label="Back to Conferences" title="Back to Conferences"><Icon name="arrow" /></button>
          <div><h1>{modal.mode === 'create' ? 'Create Conference' : 'Edit Conference'}</h1><p>Fill in the details below to publish a conference to your site.</p></div>
        </header>
        <form className="conference-editor-form" onSubmit={handleSave}>
          <section className="conference-editor-card">
            <div className="conference-editor-fields"><ConferenceFields formData={formData} onChange={handleFieldChange} /></div>
          </section>
          <footer className="conference-editor-footer">
            <button className="button" type="button" onClick={() => setModal(null)}>Discard</button>
            <button className="button primary" type="submit" disabled={saving}>{saving ? 'Saving…' : modal.mode === 'create' ? 'Create Conference' : 'Save Changes'}</button>
          </footer>
        </form>
      </div>
    );
  }

  return (
    <div className={`page-enter${isEvents ? ' events-page news-aligned-content-page' : ''}${isBlogs ? ' blogs-page figma-content-page news-aligned-content-page' : ''}${isAnnouncements ? ' announcements-page figma-content-page news-aligned-content-page' : ''}${isConferences ? ' conferences-page figma-content-page news-aligned-content-page' : ''}`}>
      <header className="page-header">
        <div>
          {!isFigmaContent && <p className="eyebrow">Content workspace</p>}
          <h1 className="page-title">{type.charAt(0).toUpperCase() + type.slice(1)}</h1>
          <p className="page-subtitle">{cfg.helper}</p>
        </div>
        {!isFigmaContent && <div className="page-actions">
          <button className="button primary" id={`create-${type}`} onClick={openCreate}>
            <Icon name="plus" />New {cfg.singular}
          </button>
        </div>}
      </header>

      {isEvents && <div className="events-tabs"><button className={eventView === 'upcoming' ? 'active' : ''} onClick={() => setEventView('upcoming')}>Upcomming Events</button><button className={eventView === 'past' ? 'active' : ''} onClick={() => setEventView('past')}>Past events</button></div>}
      {!isFigmaContent && <div className="content-strip">
        <Icon name={cfg.icon} />
        <span>
          <strong>{totalCount} total items</strong> · {items.filter(i => i.status === 'Published').length} published · {items.filter(i => i.status === 'Draft').length} drafts
        </span>
      </div>}

      <section className="panel table-panel">
        <div className="toolbar">
          {isFigmaContent ? <>
            <div className="toolbar-left events-filter-controls">
              <button className="events-control-button" type="button" disabled={filterControlsDisabled} onClick={() => document.getElementById(`${type}StatusFilter`)?.focus()}><Icon name="filter" />Filter</button>
              {isBlogs && <label className="events-select-control"><span>Category</span><select disabled={filterControlsDisabled} value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}><option value="">All</option>{[...new Set(items.map(item => item.category).filter(Boolean))].map(category => <option key={category} value={category}>{category}</option>)}</select></label>}
              {isAnnouncements && <label className="events-select-control"><span>Priority</span><select disabled={filterControlsDisabled} value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)}><option value="">All</option><option value="Normal">Normal</option><option value="Important">Important</option><option value="Urgent">Urgent</option></select></label>}
              {isConferences && <label className="events-select-control"><span>Registration</span><select disabled={filterControlsDisabled} value={registrationFilter} onChange={e => setRegistrationFilter(e.target.value)}><option value="">All</option><option value="true">Open</option><option value="false">Closed</option></select></label>}
              <label className="events-select-control"><span>Status</span><select id={`${type}StatusFilter`} disabled={filterControlsDisabled} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}><option value="">All</option><option value="Published">Published</option><option value="Draft">Draft</option><option value="Archived">Archived</option></select></label>
              <label className="events-select-control events-sort-control"><span>Sort</span><select disabled={filterControlsDisabled} value={eventSort} onChange={e => setEventSort(e.target.value)}><option value={isEvents ? 'eventdate-desc' : 'publishdate-desc'}>Newest date</option><option value={isEvents ? 'eventdate-asc' : 'publishdate-asc'}>Oldest date</option><option value="title-asc">Title A-Z</option><option value="title-desc">Title Z-A</option></select></label>
            </div>
            <div className="toolbar-right events-toolbar-right">
              <label className={`search-box${filterControlsDisabled ? ' is-disabled' : ''}`}><Icon name="search" /><input disabled={filterControlsDisabled} id={`${type}Search`} placeholder="Search" value={search} onChange={e => setSearch(e.target.value)} /></label>
              <button className="button primary events-add" onClick={openCreate}><Icon name="plus" />{isEvents ? 'Add Events' : isBlogs ? 'New Blog' : isAnnouncements ? 'New Announcement' : 'New Conference'}</button>
            </div>
          </> : <div className="toolbar-left">
            <label className="search-box">
              <Icon name="search" />
              <input
                id={`${type}Search`}
                placeholder={`Search ${type}...`}
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </label>
            <select
              className="control-select"
              id={`${type}StatusFilter`}
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="">All</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
              <option value="Archived">Archived</option>
            </select>
          </div>}
        </div>

        <div className={`data-table-wrap${!loading && visibleItems.length === 0 ? ' is-empty' : ''}`}>
          <table className="data-table">
            <thead>
              {isEvents ? <tr><th className="event-check-cell"><input type="checkbox" aria-label="Select all events" checked={allVisibleSelected} onChange={e => setSelectedIds(e.target.checked ? visibleIds : [])} /></th><th className="event-title-column">Title</th><th>Location</th><th>Date &amp; Time</th><th>Organizer</th><th>Registration Link</th><th>Status</th><th>Action</th></tr>
                : isBlogs ? <tr><th className="event-check-cell"><input type="checkbox" aria-label="Select all blogs" checked={allVisibleSelected} onChange={e => setSelectedIds(e.target.checked ? visibleIds : [])} /></th><th className="event-title-column">Blog Title</th><th>Slug</th><th>Author</th><th>Category</th><th>Publish Date</th><th>Status</th><th>Action</th></tr>
                  : isAnnouncements ? <tr><th className="event-check-cell"><input type="checkbox" aria-label="Select all announcements" checked={allVisibleSelected} onChange={e => setSelectedIds(e.target.checked ? visibleIds : [])} /></th><th className="event-title-column">Title</th><th>Announcement Date</th><th>Priority</th><th>Active Period</th><th>Status</th><th>Action</th></tr>
                    : isConferences ? <tr><th className="event-check-cell"><input type="checkbox" aria-label="Select all conferences" checked={allVisibleSelected} onChange={e => setSelectedIds(e.target.checked ? visibleIds : [])} /></th><th className="event-title-column">Conference Title</th><th>Venue</th><th>Registration</th><th>Status</th><th>Conference Date</th><th>Action</th></tr>
                    : <tr><th>Title</th><th>Status</th><th>Updated</th><th></th></tr>}
            </thead>
            <tbody id={`${type}Rows`}>
              {loading ? (
                <tr><td colSpan={tableColumnCount}><div className="empty-search"><strong>Loading…</strong></div></td></tr>
              ) : visibleItems.length === 0 ? (
                <tr><td colSpan={tableColumnCount}><div className="empty-search content-empty"><Icon name={isEvents || isConferences ? 'calendar' : isBlogs ? 'spark' : isAnnouncements ? 'bell' : cfg.icon} /><strong>{isBlogs ? 'No blogs available' : isAnnouncements ? 'No announcements available' : isConferences ? 'No conferences available' : `No ${isEvents ? 'events' : type} found`}</strong></div></td></tr>
              ) : visibleItems.map(item => (
                isEvents ? <tr key={getId(item)}>
                  <td className="event-check-cell"><input type="checkbox" aria-label={`Select ${item.eventTitle}`} checked={selectedIds.includes(getId(item))} onChange={e => setSelectedIds(ids => e.target.checked ? [...new Set([...ids, getId(item)])] : ids.filter(id => id !== getId(item)))} /></td>
                  <td className="title-cell event-title-column"><div className="item-title"><span className="item-thumb">{item.image ? <img src={mediaUrl(item.image)} alt="" /> : <Icon name="calendar" />}</span><span><strong>{item.eventTitle}</strong><small>{item.shortDescription ?? item.description}</small></span></div></td>
                  <td>{item.location}</td><td><strong>{item.eventDate ? new Date(item.eventDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</strong><small className="event-time">{item.eventTime ? String(item.eventTime).slice(0, 5) : '—'}</small></td><td>{item.organizer}</td><td>{item.registrationLink ? <a className="event-link" href={item.registrationLink} target="_blank" rel="noreferrer">Registration</a> : '—'}</td><td><span className={`status ${statusClass(item.status)}`}>{item.status}</span></td><td><div className="row-actions"><button className="row-action" title="View" onClick={() => navigate(`/events/${getId(item)}`)}><Icon name="eye" /></button><button className="row-action" title="Edit" onClick={() => openEdit(item)}><Icon name="edit" /></button><button className="row-action" title="Delete" onClick={() => openDelete(item)}><Icon name="trash" /></button></div></td>
                </tr> : isBlogs ? <tr key={getId(item)}>
                  <td className="event-check-cell"><input type="checkbox" aria-label={`Select ${item.title}`} checked={selectedIds.includes(getId(item))} onChange={e => setSelectedIds(ids => e.target.checked ? [...new Set([...ids, getId(item)])] : ids.filter(id => id !== getId(item)))} /></td>
                  <td className="title-cell event-title-column"><div className="item-title"><span className="item-thumb">{item.featuredImage ? <img src={mediaUrl(item.featuredImage)} alt="" /> : <Icon name="spark" />}</span><span><strong>{item.title}</strong><small>{item.content}</small></span></div></td>
                  <td><span className="slug-value">/{item.slug}</span></td><td>{item.author || '—'}</td><td>{item.category || '—'}</td>
                  <td>{item.publishDate ? new Date(item.publishDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</td>
                  <td><span className={`status ${statusClass(item.status)}`}>{item.status}</span></td>
                  <td><div className="row-actions"><button className="row-action" title="View" onClick={() => navigate(`/blogs/${getId(item)}`)}><Icon name="eye" /></button><button className="row-action" title="Edit" onClick={() => openEdit(item)}><Icon name="edit" /></button><button className="row-action action-more" title="More actions" onClick={e => openActionMenu(e, item)}><Icon name="more" /></button></div></td>
                </tr> : isAnnouncements ? <tr key={getId(item)}>
                  <td className="event-check-cell"><input type="checkbox" aria-label={`Select ${item.title}`} checked={selectedIds.includes(getId(item))} onChange={e => setSelectedIds(ids => e.target.checked ? [...new Set([...ids, getId(item)])] : ids.filter(id => id !== getId(item)))} /></td>
                  <td className="title-cell event-title-column"><div className="item-title"><span className="item-thumb announcement-thumb"><Icon name="bell" /></span><span><strong>{item.title}</strong><small>{item.description}</small></span></div></td>
                  <td>{item.announcementDate ? new Date(item.announcementDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</td>
                  <td><span className={`priority-badge priority-${String(item.priority || 'normal').toLowerCase()}`}>{item.priority || 'Normal'}</span></td>
                  <td><span className="active-period">{item.startDate ? new Date(item.startDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '—'} – {item.endDate ? new Date(item.endDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</span></td>
                  <td><span className={`status ${statusClass(item.status)}`}>{item.status}</span></td>
                  <td><div className="row-actions"><button className="row-action" title="View" onClick={() => navigate(`/announcements/${getId(item)}`)}><Icon name="eye" /></button><button className="row-action" title="Edit" onClick={() => openEdit(item)}><Icon name="edit" /></button><button className="row-action action-more" title="More actions" onClick={e => openActionMenu(e, item)}><Icon name="more" /></button></div></td>
                </tr> : isConferences ? <tr key={getId(item)}>
                  <td className="event-check-cell"><input type="checkbox" aria-label={`Select ${item.conferenceName}`} checked={selectedIds.includes(getId(item))} onChange={e => setSelectedIds(ids => e.target.checked ? [...new Set([...ids, getId(item)])] : ids.filter(id => id !== getId(item)))} /></td>
                  <td className="title-cell event-title-column"><div className="item-title"><span className="item-thumb">{item.image ? <img src={mediaUrl(item.image)} alt="" /> : <Icon name="calendar" />}</span><span><strong>{item.conferenceName}</strong><small>{item.description}</small></span></div></td>
                  <td>{item.venue || '—'}</td>
                  <td><span className={`status ${item.isRegistrationOpen ? 'status-published' : 'status-draft'}`}>{item.isRegistrationOpen ? 'Open' : 'Closed'}</span></td>
                  <td><span className={`status ${statusClass(item.status)}`}>{item.status}</span></td>
                  <td>{item.conferenceDate ? new Date(item.conferenceDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</td>
                  <td><div className="row-actions"><button className="row-action" title="View" onClick={() => navigate(`/conferences/${getId(item)}`)}><Icon name="eye" /></button><button className="row-action" title="Edit" onClick={() => openEdit(item)}><Icon name="edit" /></button><button className="row-action action-more" title="More actions" onClick={e => openActionMenu(e, item)}><Icon name="more" /></button></div></td>
                </tr> : <tr key={getId(item)}>
                  <td className="title-cell">
                    <div className="item-title">
                      <span className="item-thumb">{((item.title ?? item.eventTitle ?? item.conferenceName ?? '??')).slice(0, 2).toUpperCase()}</span>
                      <span>
                        <strong>{item.title ?? item.eventTitle ?? item.conferenceName}</strong>
                        <small>{item.shortDescription ?? item.description ?? item.summary ?? ''}</small>
                      </span>
                    </div>
                  </td>
                  <td><span className={`status ${statusClass(item.status)}`}>{item.status}</span></td>
                  <td>{item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : '—'}</td>
                  <td>
                    <div className="row-actions">
                      {item.status !== 'Published' && (
                        <button className="row-action" title="Publish" onClick={() => handlePublish(item)}>
                          <Icon name="check" />
                        </button>
                      )}
                      <button className="row-action" title="View" onClick={() => navigate(`/${type}/${getId(item)}`)}>
                        <Icon name="eye" />
                      </button>
                      <button className="row-action" title="Edit" onClick={() => openEdit(item)}>
                        <Icon name="edit" />
                      </button>
                      <button className="row-action" title="Delete" onClick={() => openDelete(item)}>
                        <Icon name="trash" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!loading && visibleItems.length > 0 && <footer className={`pagination${isFigmaContent ? ' events-pagination' : ''}`}>
          <span>{isFigmaContent ? `${totalCount === 0 ? 0 : (page - 1) * pageSize + 1}-${Math.min(page * pageSize, totalCount)} of ${totalCount}` : `Showing ${items.length} of ${totalCount} items`}</span>
          <div className="page-buttons">
            {isFigmaContent && <button className="page-button" aria-label="First page" disabled={page <= 1} onClick={() => setPage(1)}>«</button>}
            <button className="page-button" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>{isFigmaContent ? '‹' : 'Previous'}</button>
            {(isFigmaContent ? paginationPages : Array.from({ length: totalPages }, (_, i) => i + 1).slice(0, 7)).map((pageNumber, index) => pageNumber === 'ellipsis' ? <span className="page-ellipsis" key={`ellipsis-${index}`}>...</span> : (
              <button key={pageNumber} className={`page-button${pageNumber === page ? ' active' : ''}`} onClick={() => setPage(pageNumber)}>{pageNumber}</button>
            ))}
            <button className="page-button" aria-label="Next page" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>{isFigmaContent ? '›' : 'Next'}</button>
            {isFigmaContent && <button className="page-button" aria-label="Last page" disabled={page >= totalPages} onClick={() => setPage(totalPages)}>»</button>}
          </div>
          {isFigmaContent && <label className="events-page-size"><select value={pageSize} onChange={e => setPageSize(Number(e.target.value))}><option value="10">10 per page</option><option value="15">15 per page</option><option value="20">20 per page</option><option value="25">25 per page</option></select></label>}
        </footer>}
      </section>

      {actionMenu && createPortal(
        <div className="content-action-menu" style={{ top: actionMenu.top, left: actionMenu.left }} onClick={e => e.stopPropagation()}>
          {statusActionsFor(actionMenu.item).map(action => (
            <button type="button" key={action.status} onClick={() => handleStatusChange(actionMenu.item, action.status)}><Icon name={action.icon} />{action.label}</button>
          ))}
          <button type="button" className="danger" onClick={() => { const item = actionMenu.item; setActionMenu(null); openDelete(item); }}><Icon name="trash" />Delete</button>
        </div>,
        document.body
      )}

      {/* Create / Edit modal — rendered via portal at document.body */}
      {modal && (modal.mode === 'create' || modal.mode === 'edit') && (
        <Modal
          title={isEvents ? `${modal.mode === 'create' ? 'Create' : 'Edit'} Event` : isBlogs ? `${modal.mode === 'create' ? 'Create' : 'Edit'} Blog` : isAnnouncements ? `${modal.mode === 'create' ? 'Create' : 'Edit'} Announcement` : `${modal.mode === 'create' ? 'New' : 'Edit'} ${cfg.singular}`}
          subtitle={isEvents ? 'Manage event information and publishing details.' : isBlogs ? 'Create, manage, and publish blogs.' : isAnnouncements ? 'This will be displayed to members across your website.' : modal.mode === 'create' ? 'Create a draft and publish when ready.' : 'Update content details.'}
          onClose={() => setModal(null)}
          wide={wideModal}
          drawer={isFigmaContent}
          footer={
            <>
              <button className="button" onClick={() => setModal(null)}>Cancel</button>
              <button className="button primary" form="contentForm" type="submit" disabled={saving}>
                {saving ? 'Saving…' : isEvents ? (modal.mode === 'create' ? 'Save Draft' : 'Save Changes') : isBlogs ? (modal.mode === 'create' ? 'Create Blog' : 'Save Changes') : isAnnouncements ? (modal.mode === 'create' ? 'Create Announcement' : 'Save Changes') : modal.mode === 'create' ? 'Create draft' : 'Save changes'}
              </button>
            </>
          }
        >
          <form id="contentForm" onSubmit={handleSave}>
            <div className="form-grid">
              <FieldsComponent formData={formData} onChange={handleFieldChange} />
            </div>
          </form>
        </Modal>
      )}

      {/* Delete confirmation modal */}
      {modal?.mode === 'delete' && (
        <Modal
          title="Delete content"
          subtitle="This action cannot be undone."
          onClose={() => setModal(null)}
          footer={
            <>
              <button className="button" onClick={() => setModal(null)}>Cancel</button>
              <button className="button danger" onClick={handleDelete} disabled={saving}>
                {saving ? 'Deleting…' : 'Delete'}
              </button>
            </>
          }
        >
          <div className="confirm-copy">
            <strong>{deleteTarget?.title ?? deleteTarget?.eventTitle ?? deleteTarget?.conferenceName}</strong> will be permanently deleted.
          </div>
        </Modal>
      )}
    </div>
  );
}
