import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import { Icon } from '../components/ui/Icons';
import { addImage, changeAlbumStatus, createAlbum, deleteAlbum, deleteImage, getAlbums, getImages, reorderImages, updateAlbum, updateImage } from '../api/gallery';
import { uploadFile } from '../api/upload';
import { mediaUrl } from '../utils/mediaUrl';

const statuses = ['Draft', 'Published', 'Archived'];
const emptyAlbum = () => ({ albumName: '', description: '', coverImage: '', albumDate: new Date().toISOString().slice(0, 10), status: 'Draft' });
const emptyImage = () => ({ imageUrl: '', caption: '', sortOrder: 0, status: 'Draft' });
const albumStatusActions = status => status === 'Published'
  ? [{ label: 'Move to Draft', status: 'Draft', icon: 'edit' }, { label: 'Archive', status: 'Archived', icon: 'archive' }]
  : status === 'Archived'
    ? [{ label: 'Publish', status: 'Published', icon: 'check' }, { label: 'Move to Draft', status: 'Draft', icon: 'edit' }]
    : [{ label: 'Publish', status: 'Published', icon: 'check' }, { label: 'Archive', status: 'Archived', icon: 'archive' }];

function Modal({ title, subtitle, children, footer, onClose, wide = false }) {
  useEffect(() => { document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = ''; }; }, []);
  return createPortal(<div className="modal-layer open" onClick={e => e.target === e.currentTarget && onClose()} role="presentation">
    <section className="modal-card" style={wide ? { width: 'min(100% - 32px, 900px)' } : undefined} role="dialog" aria-modal="true">
      <header className="modal-head"><div><h2>{title}</h2><p>{subtitle}</p></div><button className="icon-button" onClick={onClose} aria-label="Close"><Icon name="close" /></button></header>
      <div className="modal-body">{children}</div>{footer && <footer className="modal-footer">{footer}</footer>}
    </section>
  </div>, document.body);
}

function ImageFileField({ value, onChange, label = 'Image' }) {
  const selected = value instanceof File ? value : null;
  const [preview, setPreview] = useState(typeof value === 'string' ? mediaUrl(value) : '');
  useEffect(() => {
    if (!selected) { setPreview(typeof value === 'string' ? mediaUrl(value) : ''); return undefined; }
    const url = URL.createObjectURL(selected); setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [selected, value]);
  return <div className="field full"><label>{label}</label>
    <label className={`gallery-file-drop${preview ? ' has-preview' : ''}`}>
      {preview ? <img src={preview} alt={`${label} preview`} /> : <><Icon name="upload" /><strong>Click to upload an image</strong><span>JPG, PNG, GIF, or WEBP · max 10 MB</span></>}
      <input type="file" accept="image/jpeg,image/png,image/gif,image/webp" onChange={e => onChange(e.target.files?.[0] ?? '')} />
    </label>
    <small style={{ color: 'var(--muted)', display: 'block', marginTop: 6 }}>{selected ? `Selected: ${selected.name}` : value ? `Current image: ${value}` : 'JPG, PNG, GIF, or WEBP (max 10 MB)'}</small></div>;
}

function PendingImagePreview({ file }) {
  const [src, setSrc] = useState('');
  useEffect(() => { const url = URL.createObjectURL(file); setSrc(url); return () => URL.revokeObjectURL(url); }, [file]);
  return <img src={src} alt={file.name} />;
}

function MultipleImageField({ files, onChange }) {
  const addFiles = selected => {
    const images = Array.from(selected ?? []).filter(file => /^image\/(jpeg|png|gif|webp)$/.test(file.type) && file.size <= 10 * 1024 * 1024);
    onChange([...files, ...images].slice(0, 100));
  };
  return <section className="gallery-editor-section gallery-editor-images">
    <p className="gallery-form-section-title">ALBUM IMAGES</p>
    <label className="gallery-multiple-drop"><Icon name="upload" /><strong>Upload multiple images</strong><span>JPG, PNG, GIF or WEBP · max 10 MB each</span><small>Browse files</small><input type="file" multiple accept="image/jpeg,image/png,image/gif,image/webp" onChange={event => { addFiles(event.target.files); event.target.value = ''; }} /></label>
    {files.length > 0 && <div className="gallery-pending-grid">{files.map((file, index) => <figure key={`${file.name}-${file.lastModified}-${index}`}><PendingImagePreview file={file} /><figcaption title={file.name}>{file.name}</figcaption><button type="button" aria-label={`Remove ${file.name}`} onClick={() => onChange(files.filter((_, itemIndex) => itemIndex !== index))}><Icon name="close" /></button></figure>)}</div>}
  </section>;
}

export default function Gallery() {
  const navigate = useNavigate();
  const location = useLocation();
  const notify = useOutletContext()?.notify ?? (() => {});
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [albumDialog, setAlbumDialog] = useState(null);
  const [albumForm, setAlbumForm] = useState(emptyAlbum());
  const [manageAlbum, setManageAlbum] = useState(null);
  const [images, setImages] = useState([]);
  const [imageForm, setImageForm] = useState(emptyImage());
  const [editingImageId, setEditingImageId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortDirection, setSortDirection] = useState('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [pendingImages, setPendingImages] = useState([]);
  const [menuId, setMenuId] = useState(null);

  useEffect(() => {
    if (!location.state?.create) return;
    setAlbumForm(emptyAlbum());
    setPendingImages([]);
    setAlbumDialog({ mode: 'create' });
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate]);

  const loadAlbums = useCallback(async () => {
    setLoading(true);
    try { const result = await getAlbums({ page: 1, pageSize: 100 }); setAlbums(result?.items ?? []); }
    catch (error) { notify(error?.response?.data?.message ?? 'Could not load gallery albums.'); }
    finally { setLoading(false); }
  }, [notify]);
  useEffect(() => { loadAlbums(); }, [loadAlbums]);
  useEffect(() => { if (menuId === null) return undefined; const close = () => setMenuId(null); document.addEventListener('click', close); return () => document.removeEventListener('click', close); }, [menuId]);

  const manage = async (album) => {
    try { setManageAlbum(album); setImages(await getImages(album.id)); setImageForm(emptyImage()); setEditingImageId(null); }
    catch (error) { notify(error?.response?.data?.message ?? 'Could not load album images.'); }
  };

  const saveAlbum = async (event) => {
    event.preventDefault(); setSaving(true);
    try {
      const payload = { ...albumForm };
      if (albumDialog.mode === 'create') payload.status = 'Draft';
      else delete payload.status;
      if (payload.coverImage instanceof File) payload.coverImage = await uploadFile(payload.coverImage, 'image');
      if (!payload.coverImage) payload.coverImage = null;
      if (!payload.description) payload.description = null;
      const uploadedImages = await Promise.all(pendingImages.map(async (file, sortOrder) => ({ imageUrl: await uploadFile(file, 'image'), caption: file.name.replace(/\.[^.]+$/, ''), sortOrder })));
      if (albumDialog.mode === 'create') {
        await createAlbum({ ...payload, images: uploadedImages });
      } else {
        await updateAlbum(albumDialog.album.id, payload);
        await Promise.all(uploadedImages.map(image => addImage({ ...image, albumId: albumDialog.album.id, status: 'Draft' })));
      }
      notify(`Album ${albumDialog.mode === 'create' ? 'created' : 'updated'}.`); setAlbumDialog(null); loadAlbums();
    } catch (error) { notify(error?.response?.data?.message ?? 'Could not save album.'); }
    finally { setSaving(false); }
  };

  const saveImage = async (event) => {
    event.preventDefault(); if (!manageAlbum) return; setSaving(true);
    try {
      const payload = { ...imageForm, albumId: manageAlbum.id };
      if (payload.imageUrl instanceof File) payload.imageUrl = await uploadFile(payload.imageUrl, 'image');
      if (!payload.imageUrl) throw new Error('Select an image file first.');
      if (editingImageId) await updateImage(editingImageId, payload); else await addImage({ ...payload, sortOrder: images.length });
      notify(`Image ${editingImageId ? 'updated' : 'added'}.`); setImages(await getImages(manageAlbum.id)); setImageForm(emptyImage()); setEditingImageId(null);
    } catch (error) { notify(error?.response?.data?.message ?? error.message ?? 'Could not save image.'); }
    finally { setSaving(false); }
  };

  const moveImage = async (index, direction) => {
    const nextIndex = index + direction; if (!manageAlbum || nextIndex < 0 || nextIndex >= images.length) return;
    const reordered = [...images]; [reordered[index], reordered[nextIndex]] = [reordered[nextIndex], reordered[index]];
    try { await reorderImages(manageAlbum.id, { items: reordered.map((image, sortOrder) => ({ imageId: image.id, sortOrder })) }); setImages(reordered.map((image, sortOrder) => ({ ...image, sortOrder }))); }
    catch (error) { notify(error?.response?.data?.message ?? 'Could not reorder images.'); }
  };

  const removeAlbum = async (album) => {
    if (!window.confirm(`Move “${album.albumName}” to trash?`)) return;
    try { await deleteAlbum(album.id); notify('Album moved to trash.'); loadAlbums(); }
    catch (error) { notify(error?.response?.data?.message ?? 'Could not delete album.'); }
  };
  const removeImage = async (image) => {
    if (!window.confirm('Move this image to trash?')) return;
    try { await deleteImage(image.id); setImages(await getImages(manageAlbum.id)); notify('Image moved to trash.'); }
    catch (error) { notify(error?.response?.data?.message ?? 'Could not delete image.'); }
  };

  const filteredAlbums = albums
    .filter(album => !statusFilter || album.status === statusFilter)
    .filter(album => `${album.albumName ?? ''} ${album.description ?? ''}`.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((left, right) => String(left.albumName ?? '').localeCompare(String(right.albumName ?? '')) * (sortDirection === 'asc' ? 1 : -1));
  const pageCount = Math.max(1, Math.ceil(filteredAlbums.length / pageSize));
  const visibleAlbums = filteredAlbums.slice((page - 1) * pageSize, page * pageSize);
  const pageNumbers = pageCount <= 7 ? Array.from({ length: pageCount }, (_, index) => index + 1) : [...new Set([1, page - 1, page, page + 1, pageCount])].filter(number => number > 0 && number <= pageCount).sort((a, b) => a - b);
  const filterControlsDisabled = !loading && albums.length === 0;
  useEffect(() => { if (page > pageCount) setPage(pageCount); }, [page, pageCount]);

  if (albumDialog) return <div className="conference-editor-page gallery-editor-page page-enter">
    <header className="conference-editor-heading">
      <div><h1>{albumDialog.mode === 'create' ? 'Create Album' : 'Edit Album'}</h1><p>Name your album, set a cover, and upload its images.</p></div>
    </header>
    <form className="conference-editor-form" onSubmit={saveAlbum}>
      <section className="conference-editor-card gallery-editor-layout">
        <div className="gallery-editor-main gallery-editor-section">
          <p className="gallery-form-section-title">ALBUM DETAILS</p>
          <div className="field"><label>Album Name *</label><input className="input" required placeholder="e.g. Annual Gala 2026" value={albumForm.albumName} onChange={e => setAlbumForm(f => ({ ...f, albumName: e.target.value }))} /></div>
          <div className="field gallery-description"><label>Description *</label><textarea className="textarea" required maxLength={1000} placeholder="e.g. Highlights from our black-tie celebration marking the close of the membership year." value={albumForm.description ?? ''} onChange={e => setAlbumForm(f => ({ ...f, description: e.target.value }))} /><small>{albumForm.description?.length ?? 0} characters</small></div>
        </div>
        <aside className="gallery-editor-aside">
          <div className="gallery-editor-section"><p className="gallery-form-section-title">COVER IMAGE</p><ImageFileField label="" value={albumForm.coverImage} onChange={coverImage => setAlbumForm(f => ({ ...f, coverImage }))} /></div>
        </aside>
        <MultipleImageField files={pendingImages} onChange={setPendingImages} />
      </section>
      <footer className="conference-editor-footer"><button className="button" type="button" onClick={() => { setPendingImages([]); setAlbumDialog(null); }}>Discard</button><button className="button primary" type="submit" disabled={saving}>{saving ? 'Saving…' : albumDialog.mode === 'create' ? 'Create Album' : 'Save Changes'}</button></footer>
    </form>
  </div>;

  return <div className="news-aligned-content-page gallery-page page-enter">
    <header className="page-header"><div><h1 className="page-title">Gallery Albums</h1><p className="page-subtitle">Create albums, upload images, add captions, and control display order.</p></div></header>
    <section className="table-panel gallery-table-panel">
      <div className="toolbar gallery-toolbar"><div className="toolbar-left"><button className="button" disabled={filterControlsDisabled}><Icon name="filter" />Filter</button><select className="input compact-select" disabled={filterControlsDisabled} value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}><option value="">Status</option>{statuses.map(status => <option key={status}>{status}</option>)}</select><button className="button" disabled={filterControlsDisabled} onClick={() => setSortDirection(value => value === 'asc' ? 'desc' : 'asc')}>Sort <span className="sort-arrows">↕</span></button></div><div className="gallery-toolbar-right"><label className={`search-box${filterControlsDisabled ? ' is-disabled' : ''}`}><Icon name="search" /><input disabled={filterControlsDisabled} placeholder="Search" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} /></label><button className="button primary" onClick={() => { setAlbumForm(emptyAlbum()); setPendingImages([]); setAlbumDialog({ mode: 'create' }); }}><Icon name="plus" />Add Album</button></div></div>
      <div className={`data-table-wrap gallery-table-wrap${!loading && visibleAlbums.length === 0 ? ' is-empty' : ''}`}><table className="data-table gallery-table"><thead><tr><th><input type="checkbox" aria-label="Select all albums" disabled={!visibleAlbums.length} /></th><th>Albums</th><th>Image</th><th>Status</th><th>Date &amp; Time</th><th>Action</th></tr></thead><tbody>
        {loading ? <tr><td colSpan={6}><div className="content-empty"><strong>Loading albums…</strong></div></td></tr> : visibleAlbums.length === 0 ? <tr><td colSpan={6}><div className="content-empty gallery-empty"><Icon name="image" /><strong>No albums available</strong><span>Create an album to start your gallery.</span></div></td></tr> : visibleAlbums.map(album => <tr key={album.id}>
          <td><input type="checkbox" aria-label={`Select ${album.albumName}`} /></td>
          <td><div className="gallery-album-cell"><div className="gallery-table-thumb" style={album.coverImage ? { backgroundImage:`url(${mediaUrl(album.coverImage)})` } : undefined}><Icon name="image" /></div><div><strong>{album.albumName}</strong><small>{album.description || 'No description'}</small></div></div></td>
          <td><span className="gallery-image-count"><Icon name="image" />{album.imageCount ?? 0}</span></td>
          <td><span className={`status status-${String(album.status).toLowerCase()}`}>{album.status}</span></td>
          <td>{album.albumDate ? new Date(album.albumDate).toLocaleDateString() : '—'}</td>
          <td><div className="row-actions gallery-row-actions">
            <button className="row-action" title="View album" onClick={() => navigate(`/gallery/${album.id}`)}><Icon name="eye" /></button>
            <button className="row-action" title="Edit album" onClick={() => { setAlbumForm({ ...album, albumDate: album.albumDate?.slice(0,10) ?? '' }); setPendingImages([]); setAlbumDialog({ mode:'edit', album }); }}><Icon name="edit" /></button>
            <div className="gallery-action-menu"><button className="row-action" title="More actions" onClick={event => { event.stopPropagation(); setMenuId(current => current === album.id ? null : album.id); }}><Icon name="more" /></button>
              {menuId === album.id && <div className="gallery-action-popover" onClick={event => event.stopPropagation()}>
                <button type="button" onClick={() => { setMenuId(null); manage(album); }}><Icon name="gallery" />Manage images</button>
                {albumStatusActions(album.status).map(action => <button type="button" key={action.status} onClick={async () => { setMenuId(null); await changeAlbumStatus(album.id, action.status); loadAlbums(); }}><Icon name={action.icon} />{action.label}</button>)}
                <button className="danger" type="button" onClick={() => { setMenuId(null); removeAlbum(album); }}><Icon name="trash" />Delete</button>
              </div>}
            </div>
          </div></td>
        </tr>)}
      </tbody></table></div>
      {visibleAlbums.length > 0 && <footer className="pagination gallery-pagination"><span>{(page-1)*pageSize+1}–{Math.min(page*pageSize,filteredAlbums.length)} of {filteredAlbums.length}</span><div className="pagination-buttons"><button aria-label="First page" disabled={page===1} onClick={()=>setPage(1)}>«</button><button aria-label="Previous page" disabled={page===1} onClick={()=>setPage(p=>p-1)}>‹</button>{pageNumbers.map((number,index)=><span className="gallery-page-number" key={number}>{index>0&&number-pageNumbers[index-1]>1&&<em>…</em>}<button className={number===page?'active':''} onClick={()=>setPage(number)}>{number}</button></span>)}<button aria-label="Next page" disabled={page===pageCount} onClick={()=>setPage(p=>p+1)}>›</button><button aria-label="Last page" disabled={page===pageCount} onClick={()=>setPage(pageCount)}>»</button></div><label className="gallery-page-size"><select aria-label="Rows per page" value={pageSize} onChange={event=>{setPageSize(Number(event.target.value));setPage(1)}}>{[10,15,20,25].map(size=><option key={size} value={size}>{size} per page</option>)}</select><span>{pageSize} per page</span><Icon name="chevron" /></label></footer>}
    </section>

    {manageAlbum && <Modal wide title={`Manage ${manageAlbum.albumName}`} subtitle="Upload photos, edit captions, and arrange the public order." onClose={() => setManageAlbum(null)}>
      <form onSubmit={saveImage}><div className="form-grid"><ImageFileField value={imageForm.imageUrl} onChange={imageUrl => setImageForm(f => ({ ...f, imageUrl }))} label="Gallery image" />
        <div className="field full"><label>Caption</label><input className="input" value={imageForm.caption ?? ''} onChange={e => setImageForm(f => ({ ...f, caption: e.target.value }))} /></div>
        <div className="field" style={{ display: 'flex', alignItems: 'end', gap: 8 }}><button className="button primary" type="submit" disabled={saving}>{saving ? 'Saving…' : editingImageId ? 'Update image' : 'Add image'}</button>{editingImageId && <button className="button" type="button" onClick={() => { setImageForm(emptyImage()); setEditingImageId(null); }}>Cancel edit</button>}</div>
      </div></form>
      <div style={{ marginTop: 24, display: 'grid', gap: 10 }}>{images.map((image, index) => <div key={image.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 10, border: '1px solid var(--line)', borderRadius: 8 }}>
        <img src={mediaUrl(image.imageUrl)} alt={image.caption || 'Gallery'} style={{ width: 58, height: 42, objectFit: 'cover', borderRadius: 5, background: 'var(--soft-2)' }} />
        <div style={{ flex: 1 }}><strong>{image.caption || 'Untitled image'}</strong><small style={{ display: 'block', color: 'var(--muted)' }}>{image.status}</small></div>
        <button className="row-action" type="button" disabled={index === 0} onClick={() => moveImage(index, -1)}>↑</button><button className="row-action" type="button" disabled={index === images.length - 1} onClick={() => moveImage(index, 1)}>↓</button>
        <button className="row-action" type="button" title="Edit" onClick={() => { setEditingImageId(image.id); setImageForm({ ...image }); }}><Icon name="edit" /></button><button className="row-action" type="button" title="Delete" onClick={() => removeImage(image)}><Icon name="trash" /></button>
      </div>)}</div>
    </Modal>}
  </div>;
}
