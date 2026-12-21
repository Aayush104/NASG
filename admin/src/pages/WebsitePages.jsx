import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getWebsitePage, listWebsitePages, publishWebsitePage, restoreWebsitePage, saveWebsitePage, websiteQueryKey } from '../api/website';
import { uploadFile } from '../api/upload';
import { mediaUrl } from '../utils/mediaUrl';
import './website-pages.css';

const textLabel = (name) => name.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/-/g, ' ');
const pageError = (error) => error.response?.data?.errors?.join(' ') || error.response?.data?.message || error.message;
const status = ({ revision, publishedRevision }) => revision === 0 ? 'Default content'
  : revision === publishedRevision ? 'Published' : publishedRevision ? 'Live with a newer draft' : 'Draft';
const liveOrigin = import.meta.env.VITE_PUBLIC_SITE_URL || (import.meta.env.DEV ? 'http://localhost:5174' : '');
const hiddenControls = new Set(['members.upload', 'gallery.lightbox']);

export default function WebsitePages() {
  const { auth } = useAuth();
  const { pageKey } = useParams();
  if (!['Admin', 'Editor'].includes(auth?.role)) return <p>You do not have access to Website Pages.</p>;
  return pageKey ? <PageLoader key={pageKey} pageKey={pageKey} canPublish={auth.role === 'Admin'} /> : <Directory />;
}

function Directory() {
  const { data, error, isPending } = useQuery({ queryKey: websiteQueryKey, queryFn: listWebsitePages });
  return <div className="website-admin">
    <div className="website-admin-heading">
      <h1>Website Pages</h1>
      <p>Manage the public website’s text, photos and sections one page at a time.</p>
    </div>
    {isPending && <p role="status">Loading pages…</p>}
    {error && <p role="alert">{pageError(error)}</p>}
    <div className="website-admin-directory">
      {data?.map((page) => <Link key={page.key} to={'/website-pages/' + page.key}>
        <strong>{page.label}</strong><span>{page.path}</span><small>{status(page)}</small>
      </Link>)}
    </div>
  </div>;
}

function PageLoader({ pageKey, canPublish }) {
  const { data, error, isPending } = useQuery({
    queryKey: [...websiteQueryKey, pageKey],
    queryFn: () => getWebsitePage(pageKey),
    refetchOnWindowFocus: false,
  });
  return <div className="website-admin">
    <Link className="website-admin-back" to="/website-pages">← All website pages</Link>
    {isPending && <p role="status">Loading page…</p>}
    {error && <p role="alert">{pageError(error)}</p>}
    {data && <PageEditor key={data.revision} page={data} canPublish={canPublish} />}
  </div>;
}

function PageEditor({ page, canPublish }) {
  const queryClient = useQueryClient();
  const { notify } = useOutletContext();
  const [content, setContent] = useState(page.draft);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [targetVersion, setTargetVersion] = useState('');
  const [uploads, setUploads] = useState(0);
  const dirty = JSON.stringify(content) !== JSON.stringify(page.draft);
  const disabled = Boolean(busy) || uploads > 0;
  const formId = 'website-page-editor';
  useEffect(() => {
    if (!dirty || busy) return;
    const warn = (event) => { event.preventDefault(); event.returnValue = ''; };
    const confirmLink = (event) => {
      const link = event.target.closest?.('a');
      if (link && link.target !== '_blank' && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey &&
          !window.confirm('Leave this page and discard your unsaved edits?')) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener('beforeunload', warn);
    document.addEventListener('click', confirmLink, true);
    return () => {
      window.removeEventListener('beforeunload', warn);
      document.removeEventListener('click', confirmLink, true);
    };
  }, [dirty, busy]);

  const editField = (key, value) => setContent((current) => ({
    ...current, fields: { ...current.fields, [key]: value },
  }));
  const resetField = (key) => setContent((current) => {
    const fields = { ...current.fields };
    delete fields[key];
    return { ...current, fields };
  });
  const editSection = (id, key, value) => setContent((current) => ({
    ...current, sections: current.sections.map((section) => section.id === id ? { ...section, [key]: value } : section),
  }));
  const toggleSection = (key) => setContent((current) => ({
    ...current, hidden: current.hidden.includes(key) ? current.hidden.filter((entry) => entry !== key) : [...current.hidden, key],
  }));
  const onUpload = (change) => setUploads((value) => value + change);
  const reload = () => queryClient.invalidateQueries({ queryKey: websiteQueryKey });

  async function mutate(action) {
    setError('');
    setBusy(action);
    try {
      if (action === 'save') await saveWebsitePage(page.key, page.revision, content);
      else if (action === 'publish') await publishWebsitePage(page.key, page.revision);
      else await restoreWebsitePage(page.key, page.revision, Number(targetVersion));
      await reload();
      notify(action === 'save' ? 'Draft saved' : action === 'publish' ? 'Page published' : 'Earlier version restored as a draft');
    } catch (failure) {
      setError(pageError(failure));
    } finally {
      setBusy('');
    }
  }

  const match = query.trim().toLowerCase();
  const groups = Object.entries(page.groups).map(([key, group]) => ({
    key, ...group,
    entries: Object.entries(group.fields).filter(([fieldKey, field]) => {
      const current = content.fields[key + '.' + fieldKey] ?? field.value;
      return !match || group.label.toLowerCase().includes(match) || nameFor(fieldKey, field).toLowerCase().includes(match) ||
        JSON.stringify(current).toLowerCase().includes(match);
    }),
  })).filter((group) => group.entries.length);

  return <>
    <div className="website-admin-heading">
      <div><h1>{page.label}</h1><p>{page.path}</p></div>
      <span className="website-admin-status">{status(page)}</span>
    </div>
    {error && <div className="website-admin-error" role="alert">
      {error} <button type="button" disabled={disabled} onClick={() => {
        if (!dirty || window.confirm('Discard edits and reload the latest version?')) void reload();
      }}>Reload saved version</button>
    </div>}
    <div className="website-admin-layout">
      <form id={formId} onSubmit={(event) => { event.preventDefault(); if (dirty && !disabled) void mutate('save'); }}>
        <label className="website-admin-search">Find text, images or sections
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search this page" />
        </label>
        {groups.length === 0 && <p role="status">No matching fields.</p>}
        {groups.map((group, index) => (
          <details key={group.key + ':' + (match ? 'search' : 'browse')} className="website-admin-group" open={index === 0 || Boolean(match)}>
            <summary>{group.label}{content.hidden.includes(group.key) && <small>Hidden</small>}</summary>
            <fieldset disabled={disabled}>
              {!hiddenControls.has(page.key + '.' + group.key) && (
                <label className="website-admin-check">
                  <input type="checkbox" checked={!content.hidden.includes(group.key)} onChange={() => toggleSection(group.key)} />
                  Show this section
                </label>
              )}
              {group.entries.map(([fieldKey, field]) => {
                const key = group.key + '.' + fieldKey;
                return <div className="website-admin-field" key={key}>
                  <ContentInput label={nameFor(fieldKey, field)} template={field.value} type={field.type} columns={field.columns}
                    value={content.fields[key] ?? field.value} onChange={(value) => editField(key, value)} onUpload={onUpload} />
                  {Object.hasOwn(content.fields, key) && <button type="button" className="website-admin-link" onClick={() => resetField(key)}>Use original value</button>}
                </div>;
              })}
            </fieldset>
          </details>
        ))}
        {page.key !== 'shared' && !match && (
          <details className="website-admin-group" open={content.sections.length > 0}>
            <summary>Additional sections</summary>
            <fieldset disabled={disabled}>
              {content.sections.map((section, index) => (
                <div className="website-admin-item" key={section.id}>
                  <div className="website-admin-item-heading"><strong>Section {index + 1}</strong>
                    <button type="button" onClick={() => setContent((current) => ({
                      ...current, sections: current.sections.filter(({ id }) => id !== section.id),
                    }))}>Remove</button>
                  </div>
                  {Object.entries({ heading: 'Heading', text: 'Text', image: 'Photo', description: 'Image description' }).map(([key, label]) => (
                    <ContentInput key={key} label={label} template="" type={key === 'image' ? 'image' : key === 'text' ? 'multiline' : 'text'}
                      value={section[key]} onChange={(value) => editSection(section.id, key, value)} onUpload={onUpload} />
                  ))}
                </div>
              ))}
              <button type="button" disabled={content.sections.length >= 15} onClick={() => setContent((current) => ({
                ...current, sections: [...current.sections, { id: crypto.randomUUID(), heading: '', text: '', image: '', description: '' }],
              }))}>Add section</button>
            </fieldset>
          </details>
        )}
      </form>
      <aside className="website-admin-actions">
        <section>
          <h2>Publication</h2>
          <p>{page.publishedRevision ? 'Version ' + page.publishedRevision + ' is live.' : 'The website shows the original page content.'}</p>
          <button form={formId} type="submit" className="website-admin-primary" disabled={disabled || !dirty}>{busy === 'save' ? 'Saving…' : 'Save draft'}</button>
          {canPublish && <button type="button" onClick={() => void mutate('publish')}
            disabled={disabled || dirty || !page.revision || page.revision === page.publishedRevision}>{busy === 'publish' ? 'Publishing…' : 'Publish page'}</button>}
          {liveOrigin && <a href={liveOrigin.replace(/\/$/, '') + page.path} target="_blank" rel="noreferrer">View public page ↗</a>}
          {dirty && <small>Save your edits before publishing. Clear text or a photo URL to remove it from the website.</small>}
          {!canPublish && <small>An administrator can publish your saved draft.</small>}
        </section>
        {page.history.length > 1 && (
          <section>
            <h2>Version history</h2>
            <label>Earlier version<select value={targetVersion} onChange={(event) => setTargetVersion(event.target.value)}>
              <option value="">Choose a version</option>
              {page.history.filter((entry) => entry.revision !== page.revision).map((entry) => (
                <option key={entry.revision} value={entry.revision}>Version {entry.revision} · {new Date(entry.createdAt).toLocaleDateString()}</option>
              ))}
            </select></label>
            <button type="button" onClick={() => void mutate('restore')} disabled={!targetVersion || disabled || dirty}>Restore as draft</button>
          </section>
        )}
      </aside>
    </div>
  </>;
}

function nameFor(key, field) {
  return field.type === 'text' || field.type === 'multiline'
    ? field.label + ' · ' + textLabel(key.replace(/^(alt|placeholder|aria-label|title|label|description|eyebrow)-/, ''))
    : field.type === 'image' ? 'Photo · ' + String(field.value).split('/').at(-1) : field.label;
}

function blankValue(template) {
  if (typeof template === 'string') return '';
  if (typeof template === 'number') return 0;
  if (typeof template === 'boolean') return false;
  if (Array.isArray(template)) return [];
  return Object.fromEntries(Object.entries(template).map(([key, value]) => [key, blankValue(value)]));
}

function ContentInput({ label, template, value, onChange, onUpload, type, columns }) {
  if (Array.isArray(template)) {
    const item = template[0];
    return (
      <div className="website-admin-collection" aria-label={label}>
        <strong>{label}</strong>
        {value.map((row, index) => (
          <div className="website-admin-item" key={index}>
            <div className="website-admin-item-heading"><strong>{row.title || row.name || row.year || 'Item ' + (index + 1)}</strong>
              <div>
                <button type="button" aria-label={'Move item ' + (index + 1) + ' up'} disabled={index === 0} onClick={() => {
                  const ordered = [...value];
                  [ordered[index - 1], ordered[index]] = [ordered[index], ordered[index - 1]];
                  onChange(ordered);
                }}>↑</button>
                <button type="button" onClick={() => onChange(value.filter((_, position) => position !== index))}>Remove item</button>
              </div>
            </div>
            {columns && Array.isArray(item) ? columns.map((column, position) => (
              <ContentInput key={column} label={column} template={item[position]} value={row[position]} onUpload={onUpload}
                onChange={(next) => onChange(value.map((entry, i) => i === index ? row.map((cell, j) => j === position ? next : cell) : entry))} />
            )) : <ContentInput label={'Item ' + (index + 1)} template={item} value={row} onUpload={onUpload}
              onChange={(next) => onChange(value.map((entry, i) => i === index ? next : entry))} />}
          </div>
        ))}
        <button type="button" disabled={value.length >= 60} onClick={() =>
          onChange([...value, columns && Array.isArray(item) ? item.map(blankValue) : blankValue(item)])}>Add item</button>
      </div>
    );
  }
  if (typeof template === 'object') {
    return <div className="website-admin-fields">{Object.entries(template).map(([key, field]) => (
      <ContentInput key={key} label={textLabel(key)} template={field} value={value[key]} onUpload={onUpload}
        onChange={(next) => onChange({ ...value, [key]: next })} />
    ))}</div>;
  }
  if (typeof template === 'boolean') return <label className="website-admin-check"><input type="checkbox" checked={value} onChange={(event) => onChange(event.target.checked)} /> {label}</label>;
  if (type === 'image' || /^(image|photo|cover|src)$/i.test(label)) return <PhotoInput label={label} value={value} onChange={onChange} onUpload={onUpload} />;
  return <label className="website-admin-input">{label}
    {type === 'multiline' || typeof template === 'string' && template.length > 110
      ? <textarea value={value} rows={4} onChange={(event) => onChange(event.target.value)} />
      : <input value={value} type={typeof template === 'number' ? 'number' : 'text'}
        onChange={(event) => onChange(typeof template === 'number' ? Number(event.target.value) : event.target.value)} />}
  </label>;
}

function PhotoInput({ label, value, onChange, onUpload }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const preview = /^https:\/\/|^\/(assets|figma|uploads)\//i.test(value) ? value : '';
  const previewUrl = preview && liveOrigin && /^\/(assets|figma)\//.test(preview) ? liveOrigin.replace(/\/$/, '') + preview : mediaUrl(preview);
  async function upload(image) {
    setBusy(true);
    setError('');
    onUpload(1);
    try { onChange(await uploadFile(image, 'image')); }
    catch (failure) { setError(pageError(failure)); }
    finally { onUpload(-1); setBusy(false); }
  }
  return <div className="website-admin-photo">
    {previewUrl && <img src={previewUrl} alt="" loading="lazy" />}
    <label className="website-admin-input">{label}<input value={value} maxLength={2000} onChange={(event) => onChange(event.target.value)} /></label>
    <label className="website-admin-input">{busy ? 'Uploading photo…' : 'Upload a photo'}
      <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={busy} onChange={(event) => {
        const image = event.target.files?.[0];
        event.target.value = '';
        if (image) void upload(image);
      }} />
    </label>
    {value && <button type="button" disabled={busy} onClick={() => onChange('')}>Remove photo</button>}
    {error && <p role="alert">{error}</p>}
  </div>;
}
