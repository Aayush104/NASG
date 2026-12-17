import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { Icon } from '../../components/ui/Icons';
import { mediaUrl } from '../../utils/mediaUrl';

import * as newsApi from '../../api/news';
import * as eventsApi from '../../api/events';
import * as blogsApi from '../../api/blogs';
import * as announcementsApi from '../../api/announcements';
import * as conferencesApi from '../../api/conferences';
import './ContentDetailPage.css';

// ── Config per type ────────────────────────────────────────────────────────────
const TYPE_CFG = {
  news: {
    label: 'News',
    getById: id => newsApi.getNewsById(id),
    publish: id => newsApi.publishNews(id),
    archive: id => newsApi.archiveNews(id),
    changeStatus: (id, status) => newsApi.changeNewsStatus(id, status),
    remove:  id => newsApi.deleteNews(id),
    titleKey: 'title',
    fields: [
      { key: 'title',            label: 'Title',             full: true },
      { key: 'category',         label: 'Category' },
      { key: 'status',           label: 'Status',            badge: true },
      { key: 'publishDate',      label: 'Publish Date',      date: true },
      { key: 'tags',             label: 'Tags',              tags: true },
      { key: 'featuredImage',    label: 'Featured Image',    image: true, full: true },
      { key: 'shortDescription', label: 'Short Description', full: true },
      { key: 'fullContent',      label: 'Full Content',      full: true, long: true },
      { key: 'createdBy',        label: 'Created By' },
      { key: 'createdAt',        label: 'Created At',        date: true },
      { key: 'updatedAt',        label: 'Last Updated',      date: true },
    ],
  },
  events: {
    label: 'Event',
    getById: id => eventsApi.getEventById(id),
    publish: id => eventsApi.publishEvent(id),
    archive: id => eventsApi.archiveEvent(id),
    changeStatus: (id, status) => eventsApi.changeEventStatus(id, status),
    remove:  id => eventsApi.deleteEvent(id),
    titleKey: 'eventTitle',
    fields: [
      { key: 'eventTitle',       label: 'Event Title',       full: true },
      { key: 'status',           label: 'Status',            badge: true },
      { key: 'eventDate',        label: 'Event Date',        date: true },
      { key: 'eventTime',        label: 'Event Time' },
      { key: 'location',         label: 'Location' },
      { key: 'organizer',        label: 'Organizer' },
      { key: 'registrationLink', label: 'Registration Link', link: true },
      { key: 'image',            label: 'Image',             image: true, full: true },
      { key: 'description',      label: 'Description',       full: true, long: true },
      { key: 'createdBy',        label: 'Created By' },
      { key: 'createdAt',        label: 'Created At',        date: true },
      { key: 'updatedAt',        label: 'Last Updated',      date: true },
    ],
  },
  blogs: {
    label: 'Blog',
    getById: id => blogsApi.getBlogById(id),
    publish: id => blogsApi.publishBlog(id),
    archive: id => blogsApi.archiveBlog(id),
    changeStatus: (id, status) => blogsApi.changeBlogStatus(id, status),
    remove:  id => blogsApi.deleteBlog(id),
    titleKey: 'title',
    fields: [
      { key: 'title',          label: 'Title',            full: true },
      { key: 'slug',           label: 'Slug' },
      { key: 'author',         label: 'Author' },
      { key: 'category',       label: 'Category' },
      { key: 'status',         label: 'Status',           badge: true },
      { key: 'publishDate',    label: 'Publish Date',     date: true },
      { key: 'tags',           label: 'Tags',             tags: true },
      { key: 'featuredImage',  label: 'Featured Image',   image: true, full: true },
      { key: 'content',        label: 'Content',          full: true, long: true },
      { key: 'seoTitle',       label: 'SEO Title',        full: true },
      { key: 'seoDescription', label: 'SEO Description',  full: true },
      { key: 'createdBy',      label: 'Created By' },
      { key: 'createdAt',      label: 'Created At',       date: true },
      { key: 'updatedAt',      label: 'Last Updated',     date: true },
    ],
  },
  announcements: {
    label: 'Announcement',
    getById: id => announcementsApi.getAnnouncementById(id),
    publish: id => announcementsApi.publishAnnouncement(id),
    archive: id => announcementsApi.archiveAnnouncement(id),
    changeStatus: (id, status) => announcementsApi.changeAnnouncementStatus(id, status),
    remove:  id => announcementsApi.deleteAnnouncement(id),
    titleKey: 'title',
    fields: [
      { key: 'title',            label: 'Title',            full: true },
      { key: 'status',           label: 'Status',           badge: true },
      { key: 'priority',         label: 'Priority',         priority: true },
      { key: 'announcementDate', label: 'Announcement Date',date: true },
      { key: 'startDate',        label: 'Start Date',       date: true },
      { key: 'endDate',          label: 'End Date',         date: true },
      { key: 'attachmentUrl',    label: 'Attachment',       link: true },
      { key: 'description',      label: 'Description',      full: true, long: true },
      { key: 'createdBy',        label: 'Created By' },
      { key: 'createdAt',        label: 'Created At',       date: true },
      { key: 'updatedAt',        label: 'Last Updated',     date: true },
    ],
  },
  conferences: {
    label: 'Conference',
    getById: id => conferencesApi.getConferenceById(id),
    publish: id => conferencesApi.publishConference(id),
    archive: id => conferencesApi.archiveConference(id),
    changeStatus: (id, status) => conferencesApi.changeConferenceStatus(id, status),
    remove:  id => conferencesApi.deleteConference(id),
    titleKey: 'conferenceName',
    fields: [
      { key: 'conferenceName',    label: 'Conference Name',  full: true },
      { key: 'theme',             label: 'Theme',            full: true },
      { key: 'status',            label: 'Status',           badge: true },
      { key: 'conferenceDate',    label: 'Date',             date: true },
      { key: 'conferenceTime',    label: 'Time' },
      { key: 'venue',             label: 'Venue' },
      { key: 'organizer',         label: 'Organizer' },
      { key: 'speakers',          label: 'Speakers',         tags: true },
      { key: 'isRegistrationOpen',label: 'Registration',     bool: true },
      { key: 'registrationLink',  label: 'Registration Link',link: true },
      { key: 'brochureUrl',       label: 'Brochure',         link: true },
      { key: 'image',             label: 'Image',            image: true, full: true },
      { key: 'description',       label: 'Description',      full: true, long: true },
      { key: 'createdBy',         label: 'Created By' },
      { key: 'createdAt',         label: 'Created At',       date: true },
      { key: 'updatedAt',         label: 'Last Updated',     date: true },
    ],
  },
};

// ── Status badge ───────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const cls = `status status-${String(status ?? '').toLowerCase().replace(/\s+/g, '-')}`;
  return <span className={cls}>{status ?? '—'}</span>;
}

// ── Priority badge ─────────────────────────────────────────────────────────────
function PriorityBadge({ value }) {
  const colors = { Normal: 'var(--blue)', Important: 'var(--amber)', Urgent: 'var(--red)' };
  const color = colors[value] ?? 'var(--body)';
  return <span style={{ color, fontWeight: 700 }}>{value ?? '—'}</span>;
}

// ── Field renderer ─────────────────────────────────────────────────────────────
function FieldValue({ field, value }) {
  if (value === undefined || value === null || value === '') return <span style={{ color: 'var(--muted)' }}>—</span>;

  if (field.badge)   return <StatusBadge status={value} />;
  if (field.priority) return <PriorityBadge value={value} />;
  if (field.bool)    return <span style={{ fontWeight: 600, color: value ? 'var(--green)' : 'var(--red)' }}>{value ? 'Open' : 'Closed'}</span>;

  if (field.date) {
    const d = new Date(value);
    return <span>{isNaN(d) ? value : d.toLocaleDateString('en', { dateStyle: 'medium' })}</span>;
  }

  if (field.image) {
    const src = mediaUrl(value);
    return (
      <div style={{ marginTop: 4 }}>
        <img
          src={src}
          alt="Featured"
          style={{ maxWidth: '100%', maxHeight: 320, borderRadius: 10, objectFit: 'cover', border: '1px solid var(--line)' }}
          onError={e => { e.target.style.display = 'none'; }}
        />
        <a href={src} target="_blank" rel="noreferrer" style={{ display: 'block', marginTop: 6, fontSize: 12, color: 'var(--blue)' }}>{value}</a>
      </div>
    );
  }

  if (field.link && value) {
    return <a href={mediaUrl(value)} target="_blank" rel="noreferrer" style={{ color: 'var(--blue)', wordBreak: 'break-all' }}>{value}</a>;
  }

  if (field.tags && value) {
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {value.split(',').map(t => t.trim()).filter(Boolean).map(t => (
          <span key={t} style={{ padding: '2px 10px', borderRadius: 99, background: 'var(--soft-2)', fontSize: 12, fontWeight: 600 }}>{t}</span>
        ))}
      </div>
    );
  }

  if (field.long) {
    return (
      <div style={{
        whiteSpace: 'pre-wrap', wordBreak: 'break-word', lineHeight: 1.7,
        background: 'var(--soft-2)', borderRadius: 8, padding: '12px 16px',
        maxHeight: 400, overflowY: 'auto', fontSize: 14,
      }}>
        {value}
      </div>
    );
  }

  return <span style={{ wordBreak: 'break-word' }}>{String(value)}</span>;
}

// ── Confirm Delete Modal ───────────────────────────────────────────────────────
function DeleteModal({ title, onConfirm, onClose, deleting }) {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  return createPortal(
    <div className="modal-layer open" onClick={e => e.target === e.currentTarget && onClose()} role="presentation">
      <section className="modal-card" role="dialog" aria-modal="true">
        <header className="modal-head">
          <div><h2>Delete content</h2><p>This action cannot be undone.</p></div>
          <button className="icon-button" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        </header>
        <div className="modal-body">
          <div className="confirm-copy"><strong>{title}</strong> will be permanently deleted.</div>
        </div>
        <footer className="modal-footer">
          <button className="button" onClick={onClose}>Cancel</button>
          <button className="button danger" onClick={onConfirm} disabled={deleting}>{deleting ? 'Deleting…' : 'Delete'}</button>
        </footer>
      </section>
    </div>,
    document.body
  );
}

// ── Main Detail Page ───────────────────────────────────────────────────────────
export default function ContentDetailPage({ type }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const ctx = useOutletContext();
  const notify = ctx?.notify ?? (() => {});

  const cfg = TYPE_CFG[type];

  const [item, setItem]         = useState(null);
  const [loading, setLoading]   = useState(true);
  const [changingStatus, setChangingStatus] = useState('');
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting]     = useState(false);
  const [error, setError]       = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await cfg.getById(id);
      setItem(data);
    } catch (e) {
      console.error(e);
      setError('Could not load this item. It may have been deleted.');
    } finally {
      setLoading(false);
    }
  }, [type, id]);

  useEffect(() => { load(); }, [load]);

  const handleStatusChange = async nextStatus => {
    setChangingStatus(nextStatus);
    try {
      if (nextStatus === 'Published') await cfg.publish(id);
      else if (nextStatus === 'Archived') await cfg.archive(id);
      else await cfg.changeStatus(id, nextStatus);
      notify(`${cfg.label} moved to ${nextStatus.toLowerCase()}.`);
      load();
    } catch (e) {
      notify(e?.response?.data?.message ?? 'Status update failed.');
    } finally {
      setChangingStatus('');
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await cfg.remove(id);
      notify(`${cfg.label} deleted.`);
      navigate(`/${type}`, { replace: true });
    } catch (e) {
      notify(e?.response?.data?.message ?? 'Delete failed.');
      setDeleting(false);
      setShowDelete(false);
    }
  };

  const title = item?.[cfg.titleKey] ?? `${cfg.label} #${id}`;
  const heroImageField = cfg.fields.find(field => field.image);
  const descriptionField = cfg.fields.find(field => field.long);
  const heroImageValue = heroImageField ? item?.[heroImageField.key] : null;
  const heroImage = mediaUrl(heroImageValue);
  const subtitle = item?.theme || item?.shortDescription || item?.category || item?.author || '';
  const summaryExcluded = new Set([
    cfg.titleKey, heroImageField?.key, descriptionField?.key, 'status', 'theme',
    'shortDescription', 'tags', 'speakers', 'attachmentUrl', 'brochureUrl',
    'registrationLink', 'isRegistrationOpen', 'seoTitle', 'seoDescription'
  ]);
  const summaryFields = cfg.fields.filter(field =>
    !summaryExcluded.has(field.key) && !field.image && !field.long && !field.tags && !field.link
  );
  const groupedFields = cfg.fields.filter(field =>
    field.key !== cfg.titleKey && field.key !== heroImageField?.key &&
    field.key !== descriptionField?.key && field.key !== 'status' &&
    !summaryFields.some(summaryField => summaryField.key === field.key)
  );
  const tagFields = groupedFields.filter(field => field.tags);
  const linkFields = groupedFields.filter(field => field.link);
  const additionalFields = groupedFields.filter(field => !field.tags && !field.link && field.key !== 'shortDescription' && field.key !== 'theme');

  if (loading) {
    return (
      <div className="page-enter" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
        <div style={{ textAlign: 'center', color: 'var(--muted)' }}>
          <div className="skeleton" style={{ width: 200, height: 20, marginBottom: 12 }} />
          <div className="skeleton" style={{ width: 300, height: 14 }} />
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="page-enter">
        <div className="empty-search" style={{ marginTop: 60 }}>
          <strong>{error ?? 'Item not found'}</strong>
        </div>
      </div>
    );
  }

  return (
    <div className="content-detail-page page-enter">
      <div className="content-detail-shell">
        <section className="content-detail-banner">
          {heroImage
            ? <a href={heroImage} target="_blank" rel="noreferrer"><img src={heroImage} alt={title} /></a>
            : <div><Icon name={type === 'events' || type === 'conferences' ? 'calendar' : type === 'announcements' ? 'bell' : 'image'} /><strong>No image uploaded</strong></div>}
        </section>

        <section className="detail-card content-detail-overview">
          <div className="content-detail-heading">
            <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
            <div className="content-detail-badges"><StatusBadge status={item.status} />{item.isRegistrationOpen && <span className="detail-registration">Reg Open</span>}</div>
          </div>
          {summaryFields.length > 0 && <div className="content-detail-meta">{summaryFields.map(field => <div key={field.key}><small>{field.label}</small><FieldValue field={field} value={item[field.key]} /></div>)}</div>}
          {linkFields.filter(field => item[field.key] && field.key === 'registrationLink').map(field => <a className="content-detail-primary-link" key={field.key} href={mediaUrl(item[field.key])} target="_blank" rel="noreferrer"><Icon name="arrow" />{item[field.key]}</a>)}
          <div className="content-detail-actions">
            {['Draft', 'Published', 'Archived'].filter(status => status !== item.status).map(status => <button className={`button${status === 'Published' ? ' primary' : ''}`} key={status} onClick={() => handleStatusChange(status)} disabled={Boolean(changingStatus)}><Icon name={status === 'Published' ? 'check' : status === 'Archived' ? 'archive' : 'edit'} />{changingStatus === status ? 'Updating…' : status === 'Draft' ? 'Move to Draft' : status === 'Archived' ? 'Archive' : 'Publish'}</button>)}
            <button className="button" onClick={() => navigate(`/${type}`, { state: { editId: id } })}><Icon name="edit" />Edit</button>
            <button className="button danger" onClick={() => setShowDelete(true)}><Icon name="trash" />Delete</button>
          </div>
        </section>

        {descriptionField && <section className="detail-card content-detail-section"><small>About this {cfg.label}</small><div className="content-detail-copy"><FieldValue field={descriptionField} value={item[descriptionField.key]} /></div></section>}

        {tagFields.map(field => <section className="detail-card content-detail-section" key={field.key}><small>{field.label}</small><div className="content-detail-tags"><FieldValue field={field} value={item[field.key]} /></div></section>)}

        {additionalFields.length > 0 && <section className="detail-card content-detail-section"><small>Additional information</small><div className="content-detail-additional">{additionalFields.map(field => <div key={field.key}><span>{field.label}</span><FieldValue field={field} value={item[field.key]} /></div>)}</div></section>}

        {linkFields.filter(field => field.key !== 'registrationLink').map(field => item[field.key] && <section className="detail-card content-detail-section" key={field.key}><small>{field.label}</small><a className="content-detail-file" href={mediaUrl(item[field.key])} target="_blank" rel="noreferrer"><span><Icon name="file" />{String(item[field.key]).split('/').pop()}</span><b>Download</b></a></section>)}
      </div>

      {/* Delete confirm modal */}
      {showDelete && (
        <DeleteModal
          title={title}
          onConfirm={handleDelete}
          onClose={() => setShowDelete(false)}
          deleting={deleting}
        />
      )}
    </div>
  );
}
