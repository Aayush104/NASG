import { useEffect, useId, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { uploadFile } from '../api/upload';
import { mediaUrl } from '../utils/mediaUrl';
import './Website.css';

const categoryOrder = ['Site-wide', 'Home', 'About', 'Leadership messages', 'Committee', 'Members', 'Conference', 'Notices', 'Gallery', 'Contact'];
const publicSiteUrl = (import.meta.env.VITE_PUBLIC_SITE_URL || (import.meta.env.DEV ? 'http://localhost:5174' : '')).replace(/\/$/, '');

const labelOverrides = {
  altText: 'Image description (alt text)',
  slug: 'URL slug (lowercase and hyphens)',
  formLink: 'Membership form file or link',
  accountNumber: 'Bank account number',
  status: 'Status or priority label',
  image: 'Image',
  showOnHome: 'Show on homepage',
  supplements: 'Additional content blocks',
  nationalFee: 'National delegate fee',
  indianFee: 'Indian delegate fee',
  foreignFee: 'Foreign delegate fee',
  hotelNote: 'Hotel rate and meal plan',
  link2: 'Secondary link',
};

function labelFor(key) {
  if (labelOverrides[key]) return labelOverrides[key];
  const spaced = key.replace(/([a-z])([A-Z0-9])/g, '$1 $2').toLowerCase();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

function emptyValue(template) {
  if (Array.isArray(template)) return [];
  if (typeof template === 'boolean') return false;
  if (typeof template === 'string') return '';
  return Object.fromEntries(Object.entries(template).map(([key, value]) => [key, emptyValue(value)]));
}

function requestError(error) {
  const data = error.response?.data;
  return data?.errors?.join(' ') || data?.message || 'The server could not complete the request.';
}

function MediaField({ label, value, onChange, kind, onUploading }) {
  const id = useId();
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError('');
    setUploading(true);
    onUploading(1);
    try {
      onChange(await uploadFile(file, kind));
    } catch (err) {
      setError(requestError(err));
    } finally {
      onUploading(-1);
      setUploading(false);
    }
  }

  const bundledAsset = value.startsWith('/') && !value.startsWith('/uploads/');
  const preview = bundledAsset ? (publicSiteUrl && publicSiteUrl + value) : mediaUrl(value);
  return <div className="website-field website-media-field">
    <label htmlFor={id}>{label}</label>
    {kind === 'image' && preview && <img src={preview} alt="" loading="lazy" />}
    <input id={id} value={value} disabled={uploading} maxLength={2048} onChange={event => onChange(event.target.value)} placeholder="Enter a URL or upload a file" />
    <div className="website-actions">
      <label className="website-upload">
        {uploading ? 'Uploading…' : kind === 'image' ? 'Upload image' : 'Upload PDF or Word document'}
        <input aria-label={kind === 'image' ? 'Upload image' : 'Upload document'} type="file" disabled={uploading} accept={kind === 'image' ? '.jpg,.jpeg,.png,.gif,.webp' : '.pdf,.doc,.docx'} onChange={upload} />
      </label>
      {value && <button type="button" disabled={uploading} onClick={() => onChange('')}>Remove</button>}
    </div>
    {error && <p role="alert">{error}</p>}
  </div>;
}

function RecordFields({ values, template, onChange, onUploading, supplementTemplate }) {
  return Object.entries(template).map(([key, sample]) => (
    <ContentField key={key} name={key} value={values[key]} template={sample}
      onChange={value => onChange(current => ({ ...current, [key]: typeof value === 'function' ? value(current[key]) : value }))}
      onUploading={onUploading} supplementTemplate={supplementTemplate} />
  ));
}

function ListField({ name, value, template, onChange, onUploading, supplementTemplate }) {
  const itemTemplate = template[0] || supplementTemplate;
  const label = labelFor(name);

  function move(index, direction) {
    onChange(items => {
      const next = [...items];
      [next[index], next[index + direction]] = [next[index + direction], next[index]];
      return next;
    });
  }

  return <fieldset className="website-list">
    <legend>{label}</legend>
    {value.length === 0 && <p>No entries yet.</p>}
    {value.map((item, index) => (
      <details key={index} className="website-item">
        <summary>{item.title || item.label || item.name || item.term || item.heading || item.category || item.text?.slice(0, 75) || `Item ${index + 1}`}</summary>
        <div className="website-item-body">
          <RecordFields values={item} template={itemTemplate} onUploading={onUploading} supplementTemplate={supplementTemplate}
            onChange={update => onChange(items => items.map((entry, i) => i === index ? update(entry) : entry))} />
          <div className="website-actions">
            <button type="button" disabled={index === 0} onClick={() => move(index, -1)}>Move up</button>
            <button type="button" disabled={index === value.length - 1} onClick={() => move(index, 1)}>Move down</button>
            <button type="button" onClick={() => onChange(items => items.filter((_, i) => i !== index))}>Remove item</button>
          </div>
        </div>
      </details>
    ))}
    <button type="button" disabled={value.length >= 150} onClick={() => onChange(items => [...items, emptyValue(itemTemplate)])}>Add item</button>
  </fieldset>;
}

function ContentField({ name, value, template, onChange, onUploading, supplementTemplate }) {
  const label = labelFor(name);
  if (Array.isArray(template)) {
    return <ListField name={name} value={value} template={template} onChange={onChange} onUploading={onUploading} supplementTemplate={supplementTemplate} />;
  }
  if (typeof template === 'boolean') {
    return <label className="website-check"><input type="checkbox" checked={value} onChange={event => onChange(event.target.checked)} />{label}</label>;
  }
  if (/^image\d*$/.test(name) || name === 'formLink') {
    return <MediaField label={label} value={value} onChange={onChange} kind={name === 'formLink' ? 'document' : 'image'} onUploading={onUploading} />;
  }
  const multiline = template.length > 90 || /^(body|quote|paragraph|description|summary)/.test(name);
  const attrs = { value, maxLength: 12000, onChange: event => onChange(event.target.value) };
  return <label className="website-field">{label}{multiline ? <textarea rows={3} {...attrs} /> : <input {...attrs} />}</label>;
}

export default function Website() {
  const query = useQuery({
    queryKey: ['website-editor'],
    queryFn: async () => (await api.get('/website/editor')).data.data,
    refetchOnWindowFocus: false,
  });
  const [active, setActive] = useState('homeHero');
  const [drafts, setDrafts] = useState({});
  const [published, setPublished] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploads, setUploads] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [conflict, setConflict] = useState(false);
  const changed = Object.keys(drafts).length > 0;

  useEffect(() => {
    if (!changed) return;
    function warn(event) {
      event.preventDefault();
      event.returnValue = '';
    }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [changed]);

  if (query.isPending) return <div className="website-editor" role="status">Loading website content…</div>;
  if (query.isError) return <div className="website-editor" role="alert">{requestError(query.error)} <button type="button" onClick={() => query.refetch()}>Try again</button></div>;

  const { sections, templates, supplementTemplate } = query.data;
  const section = published[active] || sections.find(item => item.key === active);
  const draft = drafts[active] || section.content;
  const template = templates[active];
  const isDirty = Object.hasOwn(drafts, active);
  const locked = saving || uploads > 0;

  function update(change) {
    setFeedback(null);
    setDrafts(current => ({ ...current, [active]: change(current[active] || section.content) }));
  }

  function discard() {
    setDrafts(current => {
      const next = { ...current };
      delete next[active];
      return next;
    });
    setFeedback(null);
  }

  async function reload() {
    if (isDirty && !window.confirm('Discard your unpublished changes to this section and load the latest version?')) return;
    const result = await query.refetch();
    if (result.isError) {
      setFeedback({ error: true, text: requestError(result.error) });
      return;
    }
    setPublished(current => {
      const next = { ...current };
      delete next[active];
      return next;
    });
    discard();
    setConflict(false);
  }

  async function publish(event) {
    event.preventDefault();
    if (!isDirty || locked || conflict) return;
    setFeedback(null);
    setSaving(true);
    try {
      const response = await api.put('/website/sections/' + active, { revision: section.revision, content: draft });
      setPublished(current => ({ ...current, [active]: { ...section, ...response.data.data } }));
      discard();
      setFeedback({ text: 'Published to the public website.' });
    } catch (error) {
      setConflict(error.response?.status === 409);
      setFeedback({ error: true, text: requestError(error) });
    } finally {
      setSaving(false);
    }
  }

  function select(key) {
    setActive(key);
    setConflict(false);
    setFeedback(null);
  }

  return <div className="website-editor">
    <header className="website-editor-heading">
      <div><h1>Website content</h1><p>Choose a section, make your changes, and publish them to the public site.</p></div>
      {publicSiteUrl && <a href={publicSiteUrl} target="_blank" rel="noreferrer">Open public site</a>}
    </header>
    <div className="website-editor-grid">
      <nav aria-label="Website sections" className="website-section-nav">
        {categoryOrder.map(category => <div key={category}>
          <h2>{category}</h2>
          {sections.filter(item => item.category === category).map(item => (
            <button type="button" key={item.key} aria-current={active === item.key ? 'true' : undefined} disabled={locked} onClick={() => select(item.key)}>
              {item.label}{drafts[item.key] && <small>Unsaved</small>}
            </button>
          ))}
        </div>)}
      </nav>
      <form className="website-section-form" onSubmit={publish} key={active}>
        <div className="website-form-heading">
          <div><p>{section.category}</p><h2>{section.label}</h2></div>
          <span>{isDirty ? 'Unpublished changes' : draft.visible ? 'Visible on site' : 'Hidden on site'}</span>
        </div>
        <fieldset disabled={locked} className="website-fieldset">
          <label className="website-check">
            <input type="checkbox" checked={draft.visible} onChange={event => update(current => ({ ...current, visible: event.target.checked }))} />
            Show this section on the public site
          </label>
          <RecordFields values={draft.fields} template={template.fields} supplementTemplate={supplementTemplate}
            onUploading={delta => setUploads(count => count + delta)} onChange={change => update(current => ({ ...current, fields: change(current.fields) }))} />
          {Array.isArray(draft.supplements) && <ListField name="supplements" value={draft.supplements} template={[]} supplementTemplate={supplementTemplate}
            onUploading={delta => setUploads(count => count + delta)} onChange={change => update(current => ({ ...current, supplements: change(current.supplements) }))} />}
        </fieldset>
        <div className="website-form-bottom">
          {feedback && <p role={feedback.error ? 'alert' : 'status'}>{feedback.text}</p>}
          <div className="website-actions">
            <button className="website-primary" type="submit" disabled={!isDirty || locked || conflict}>{saving ? 'Publishing…' : 'Publish section'}</button>
            {conflict
              ? <button type="button" disabled={locked} onClick={reload}>Reload latest version</button>
              : <button type="button" disabled={!isDirty || locked} onClick={discard}>Discard changes</button>}
          </div>
        </div>
      </form>
    </div>
  </div>;
}
