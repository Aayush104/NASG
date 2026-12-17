import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import * as newsApi from '../api/news';
import { uploadFile } from '../api/upload';
import { mediaUrl } from '../utils/mediaUrl';
import { Icon } from '../components/ui/Icons';
import './News.css';

const EMPTY_FORM = {
  title: '', category: '', shortDescription: '', fullContent: '',
  featuredImage: '', tags: '', publishDate: '', status: 'Draft',
};

const STATUS_OPTIONS = ['Draft', 'Published', 'Archived'];

function dateForInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = number => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function displayDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
  }).format(date);
}

function statusLabel(value) { return value; }

function availableStatusActions(status) {
  if (status === 'Published') return [{ label: 'Move to Draft', status: 'Draft', icon: 'edit' }, { label: 'Archive', status: 'Archived', icon: 'archive' }];
  if (status === 'Archived') return [{ label: 'Publish', status: 'Published', icon: 'check' }, { label: 'Move to Draft', status: 'Draft', icon: 'edit' }];
  return [{ label: 'Publish', status: 'Published', icon: 'check' }, { label: 'Archive', status: 'Archived', icon: 'archive' }];
}

function NewsDrawer({ mode, initialValue, onClose, onSaved }) {
  const [form, setForm] = useState(initialValue);
  const [saving, setSaving] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [imagePreview, setImagePreview] = useState(
    typeof initialValue.featuredImage === 'string' ? mediaUrl(initialValue.featuredImage) : '',
  );
  const fileInput = useRef(null);
  const objectUrl = useRef(null);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    };
  }, []);

  const change = (field, value) => setForm(current => ({ ...current, [field]: value }));
  const selectFile = file => {
    if (!file) return;
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = URL.createObjectURL(file);
    setImagePreview(objectUrl.current);
    change('featuredImage', file);
  };

  const submit = async event => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        category: form.category,
        shortDescription: form.shortDescription,
        fullContent: form.fullContent,
        featuredImage: form.featuredImage,
        tags: form.tags,
        publishDate: form.publishDate,
      };
      if (mode === 'create') payload.status = 'Draft';
      if (payload.featuredImage instanceof File) {
        payload.featuredImage = await uploadFile(payload.featuredImage, 'image');
      }
      Object.keys(payload).forEach(key => {
        if (payload[key] === '') payload[key] = null;
      });
      if (mode === 'edit') await newsApi.updateNews(initialValue.id, payload);
      else await newsApi.createNews(payload);
      onSaved(mode === 'edit' ? 'News article updated.' : 'News article created.');
    } catch (error) {
      onSaved('', error?.response?.data?.message ?? 'Unable to save the news article.');
    } finally {
      setSaving(false);
    }
  };

  const fileName = form.featuredImage instanceof File
    ? form.featuredImage.name
    : form.featuredImage
      ? form.featuredImage.split('/').pop()
      : '';

  return createPortal(
    <div className="news-drawer-layer" onMouseDown={event => event.target === event.currentTarget && onClose()}>
      <aside className="news-drawer" role="dialog" aria-modal="true" aria-labelledby="news-drawer-title">
        <form className="news-drawer-form" onSubmit={submit}>
          <div className="news-drawer-body">
            <header className="news-drawer-heading">
              <div>
                <h2 id="news-drawer-title">{mode === 'edit' ? 'Edit News Article' : 'Create News Article'}</h2>
                <p>{mode === 'edit' ? 'Update the article details and publishing settings.' : 'Create and prepare a news article for publication.'}</p>
              </div>
              <button type="button" className="news-close" onClick={onClose} aria-label="Close form"><Icon name="close" /></button>
            </header>

            <div className="news-form-divider" />

            <label className="news-field news-field-full">
              <span>Title <b>*</b></span>
              <input required maxLength={300} value={form.title} onChange={e => change('title', e.target.value)} placeholder="e.g. Association Launches 2026 Fellowship Program" />
            </label>

            <label className="news-field news-field-full">
              <span>Category <b>*</b></span>
              <input required maxLength={100} value={form.category} onChange={e => change('category', e.target.value)} placeholder="e.g. Research" />
            </label>

            <label className="news-field news-field-full">
              <span>Tags</span>
              <input maxLength={500} value={form.tags ?? ''} onChange={e => change('tags', e.target.value)} placeholder="e.g. Policy, Research, Community" />
            </label>

            <label className="news-field news-field-full">
              <span>Publish Date</span>
              <input type="date" value={form.publishDate ?? ''} onChange={e => change('publishDate', e.target.value)} />
            </label>

            <label className="news-field news-field-full">
              <span>Short Description <b>*</b></span>
              <textarea required maxLength={500} value={form.shortDescription} onChange={e => change('shortDescription', e.target.value)} placeholder="A one or two sentence summary..." />
              <small>{form.shortDescription.length}/500</small>
            </label>

            <label className="news-field news-field-full">
              <span>Full Content <b>*</b></span>
              <textarea className="news-content-input" required value={form.fullContent} onChange={e => change('fullContent', e.target.value)} placeholder="Write the full article body..." />
            </label>

            <div className="news-field news-field-full">
              <span>Featured Image</span>
              <button
                type="button"
                className={`news-upload${dragging ? ' dragging' : ''}${imagePreview ? ' has-preview' : ''}`}
                onClick={() => fileInput.current?.click()}
                onDragOver={event => { event.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={event => { event.preventDefault(); setDragging(false); selectFile(event.dataTransfer.files?.[0]); }}
              >
                {imagePreview && <span className="news-upload-preview"><img src={imagePreview} alt="Selected featured image preview" /></span>}
                {!imagePreview && <span className="news-upload-icon"><Icon name="upload" /></span>}
                <strong>{fileName || 'Upload Featured Image'}</strong>
                <small>{fileName ? 'Click or drop another image to replace it' : 'PNG, JPG, GIF or WEBP (max. 10 MB)'}</small>
              </button>
              <input ref={fileInput} className="sr-only" type="file" accept="image/jpeg,image/png,image/gif,image/webp" onChange={e => selectFile(e.target.files?.[0])} />
            </div>
          </div>

          <footer className="news-drawer-footer">
            <button type="button" className="news-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="news-button primary" disabled={saving}>{saving ? 'Saving…' : mode === 'edit' ? 'Save Changes' : 'Save Draft'}</button>
          </footer>
        </form>
      </aside>
    </div>,
    document.body,
  );
}

export default function News() {
  const navigate = useNavigate();
  const location = useLocation();
  const context = useOutletContext();
  const notify = context?.notify ?? (() => {});
  const notifyRef = useRef(notify);
  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [drawer, setDrawer] = useState(null);
  const [selected, setSelected] = useState(new Set());
  const [openMenu, setOpenMenu] = useState(null);
  const actionMenuRef = useRef(null);

  useEffect(() => {
    if (!location.state?.create) return;
    setDrawer({ mode: 'create', value: { ...EMPTY_FORM } });
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate]);

  useEffect(() => { notifyRef.current = notify; }, [notify]);
  useEffect(() => {
    if (!openMenu) return undefined;
    const closeMenu = event => {
      if (!actionMenuRef.current?.contains(event.target)) setOpenMenu(null);
    };
    document.addEventListener('mousedown', closeMenu);
    window.addEventListener('resize', closeMenu);
    window.addEventListener('scroll', closeMenu, true);
    return () => {
      document.removeEventListener('mousedown', closeMenu);
      window.removeEventListener('resize', closeMenu);
      window.removeEventListener('scroll', closeMenu, true);
    };
  }, [openMenu]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const sortMap = {
        newest: { sortBy: 'publishDate', sortDir: 'desc' },
        oldest: { sortBy: 'publishDate', sortDir: 'asc' },
        titleAsc: { sortBy: 'title', sortDir: 'asc' },
        titleDesc: { sortBy: 'title', sortDir: 'desc' },
      };
      const data = await newsApi.getNews({ page, pageSize, search, status, category, ...sortMap[sort] });
      const rows = data?.items ?? data?.data ?? (Array.isArray(data) ? data : []);
      setItems(rows);
      setTotalCount(data?.totalCount ?? rows.length);
      setSelected(new Set());
    } catch (error) {
      setItems([]);
      setTotalCount(0);
      notifyRef.current(error?.response?.data?.message ?? 'Unable to load news.');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, status, category, sort]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [search, status, category, sort]);

  const categories = useMemo(() => [...new Set(items.map(item => item.category).filter(Boolean))].sort(), [items]);
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const hasActiveFilters = Boolean(search.trim() || category || status);
  const filtersDisabled = !loading && totalCount === 0 && !hasActiveFilters;
  const pageNumbers = useMemo(() => {
    const candidates = [1, page - 1, page, page + 1, totalPages].filter(number => number >= 1 && number <= totalPages);
    return [...new Set(candidates)].sort((a, b) => a - b);
  }, [page, totalPages]);

  useEffect(() => {
    if (!loading && totalCount > 0 && page > totalPages) setPage(totalPages);
  }, [loading, page, totalCount, totalPages]);

  const saveComplete = (success, error) => {
    if (error) { notify(error); return; }
    notify(success);
    setDrawer(null);
    load();
  };

  const edit = item => setDrawer({ mode: 'edit', value: { ...EMPTY_FORM, ...item, publishDate: dateForInput(item.publishDate) } });

  const changeStatus = async (item, nextStatus) => {
    setOpenMenu(null);
    try { await newsApi.changeNewsStatus(item.id, nextStatus); notify(`News marked ${statusLabel(nextStatus).toLowerCase()}.`); load(); }
    catch (error) { notify(error?.response?.data?.message ?? 'Unable to change status.'); }
  };

  const toggleAll = checked => setSelected(checked ? new Set(items.map(item => item.id)) : new Set());
  const toggleOne = id => setSelected(current => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const toggleActionMenu = (item, event) => {
    const anchor = event.currentTarget.getBoundingClientRect();
    setOpenMenu(current => current?.id === item.id ? null : { id: item.id, item, anchor });
  };

  return (
    <div className="news-page">
      <header className="news-page-heading">
        <h1>News</h1>
        <p>Create, manage, and publish news.</p>
      </header>

      <section className="news-table-card">
        <div className="news-toolbar">
          <div className="news-filter-group">
            <button className="news-control-button" type="button" disabled={filtersDisabled} onClick={() => { setCategory(''); setStatus(''); }}><Icon name="filter" />Filter</button>
            <label className="news-select-control"><span className="sr-only">Category</span><select disabled={filtersDisabled} value={category} onChange={e => setCategory(e.target.value)}><option value="">Category</option>{categories.map(value => <option key={value}>{value}</option>)}</select></label>
            <label className="news-select-control"><span className="sr-only">Status</span><select disabled={filtersDisabled} value={status} onChange={e => setStatus(e.target.value)}><option value="">Status</option>{STATUS_OPTIONS.map(value => <option key={value} value={value}>{statusLabel(value)}</option>)}</select></label>
            <label className="news-select-control news-sort-control"><span className="sr-only">Sort</span><select disabled={filtersDisabled} value={sort} onChange={e => setSort(e.target.value)}><option value="newest">Sort</option><option value="oldest">Oldest</option><option value="titleAsc">Title A–Z</option><option value="titleDesc">Title Z–A</option></select></label>
          </div>
          <div className="news-toolbar-actions">
            <label className={`news-search${filtersDisabled ? ' is-disabled' : ''}`}><Icon name="search" /><input disabled={filtersDisabled} value={search} onChange={e => setSearch(e.target.value)} placeholder="Search" /></label>
            <button className="news-add-button" type="button" onClick={() => setDrawer({ mode: 'create', value: { ...EMPTY_FORM } })}><Icon name="plus" />Add News</button>
          </div>
        </div>

        <div className={`news-table-scroll${!loading && items.length === 0 ? ' is-empty' : ''}`}>
          <table className="news-table">
            <thead><tr>
              <th className="news-check"><input type="checkbox" aria-label="Select all news" checked={items.length > 0 && selected.size === items.length} onChange={e => toggleAll(e.target.checked)} /></th>
              <th>Title</th><th>Tags</th><th>Category</th><th>Publish Date</th><th>Status</th><th>Action</th>
            </tr></thead>
            <tbody>
              {loading ? <tr><td className="news-empty" colSpan="7">Loading news…</td></tr> : items.length === 0 ? <tr><td className="news-empty" colSpan="7"><span className="news-empty-icon"><Icon name="file" /></span><strong>No news found</strong></td></tr> : items.map(item => (
                <tr key={item.id}>
                  <td className="news-check"><input type="checkbox" aria-label={`Select ${item.title}`} checked={selected.has(item.id)} onChange={() => toggleOne(item.id)} /></td>
                  <td className="news-title-cell">
                    <div className="news-title-wrap">
                      <span className="news-thumb">{item.featuredImage ? <img src={mediaUrl(item.featuredImage)} alt="" /> : <Icon name="image" />}</span>
                      <span className="news-title-copy"><strong>{item.title}</strong><small>{item.shortDescription}</small></span>
                    </div>
                  </td>
                  <td>{item.tags || '—'}</td><td>{item.category}</td><td>{displayDate(item.publishDate)}</td>
                  <td><span className={`news-status is-${String(item.status).toLowerCase()}`}><i />{statusLabel(item.status)}</span></td>
                  <td>
                    <div className="news-row-actions">
                      <button title="View" onClick={() => navigate(`/news/${item.id}`)}><Icon name="eye" /></button>
                      <button title="Edit" onClick={() => edit(item)}><Icon name="edit" /></button>
                      <button title="More actions" aria-haspopup="menu" aria-expanded={openMenu?.id === item.id} onClick={event => toggleActionMenu(item, event)}><Icon name="more" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!loading && items.length > 0 && <footer className="news-pagination">
          <span>{totalCount ? `${(page - 1) * pageSize + 1}-${Math.min(page * pageSize, totalCount)} of ${totalCount}` : '0 of 0'}</span>
          <div className="news-pages">
            <button disabled={page === 1} onClick={() => setPage(1)} aria-label="First page">«</button>
            <button disabled={page === 1} onClick={() => setPage(value => value - 1)} aria-label="Previous page">‹</button>
            {pageNumbers.map((number, index) => <span key={number} className="news-page-number-wrap">{index > 0 && number - pageNumbers[index - 1] > 1 && <em>…</em>}<button className={number === page ? 'active' : ''} onClick={() => setPage(number)}>{number}</button></span>)}
            <button disabled={page === totalPages} onClick={() => setPage(value => value + 1)} aria-label="Next page">›</button>
            <button disabled={page === totalPages} onClick={() => setPage(totalPages)} aria-label="Last page">»</button>
          </div>
          <label className="news-page-size-control">
            <select
              aria-label="News items per page"
              value={pageSize}
              onChange={event => { setPageSize(Number(event.target.value)); setPage(1); }}
            >
              {[10, 15, 20, 25].map(size => <option key={size} value={size}>{size}</option>)}
            </select>
            <span>{pageSize}</span><span>per page</span><Icon name="chevron" />
          </label>
        </footer>}
      </section>

      {drawer && <NewsDrawer mode={drawer.mode} initialValue={drawer.value} onClose={() => setDrawer(null)} onSaved={saveComplete} />}
      {openMenu && createPortal(
        <div
          ref={actionMenuRef}
          className="news-action-menu"
          role="menu"
          style={{
            top: Math.min(openMenu.anchor.bottom + 6, window.innerHeight - 96),
            left: Math.max(8, openMenu.anchor.right - 144),
          }}
        >
          {availableStatusActions(openMenu.item.status).map(action => (
            <button key={action.status} type="button" role="menuitem" onClick={() => changeStatus(openMenu.item, action.status)}><Icon name={action.icon} /><span>{action.label}</span></button>
          ))}
        </div>,
        document.body,
      )}
    </div>
  );
}
