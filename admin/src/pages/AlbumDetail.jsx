import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Icon } from '../components/ui/Icons';
import { changeAlbumStatus, getAlbumById, getImages } from '../api/gallery';
import { mediaUrl } from '../utils/mediaUrl';
import './RecordDetail.css';

export default function AlbumDetail() {
  const { id } = useParams();
  const [album, setAlbum] = useState(null);
  const [images, setImages] = useState([]);
  const [changingStatus, setChangingStatus] = useState('');
  const [error, setError] = useState('');
  useEffect(() => { let active = true; Promise.all([getAlbumById(id), getImages(id)]).then(([value, photos]) => { if (active) { setAlbum(value); setImages(photos || []); } }).catch(() => active && setError('Album could not be loaded.')); return () => { active = false; }; }, [id]);
  if (error) return <div className="record-detail-state">{error}</div>;
  if (!album) return <div className="record-detail-state">Loading album…</div>;
  const cover = mediaUrl(album.coverImage);
  const updateStatus = async status => {
    setChangingStatus(status);
    try { await changeAlbumStatus(id, status); setAlbum(current => ({ ...current, status })); }
    finally { setChangingStatus(''); }
  };
  return <div className="record-detail-page page-enter"><div className="record-detail-shell">
    <section className="record-detail-banner">{cover ? <a href={cover} target="_blank" rel="noreferrer"><img src={cover} alt={album.albumName} /></a> : <div><Icon name="image" /><strong>No cover image uploaded</strong></div>}</section>
    <section className="record-detail-card"><div className="record-detail-heading"><div><h1>{album.albumName}</h1><p>Gallery album</p></div><span className={`record-detail-pill status-${String(album.status).toLowerCase()}`}>{album.status}</span></div><div className="record-detail-meta"><span><small>Album date</small><strong>{album.albumDate ? new Date(album.albumDate).toLocaleDateString('en', { dateStyle: 'medium' }) : '—'}</strong></span><span><small>Images</small><strong>{images.length}</strong></span><span><small>Created</small><strong>{album.createdAt ? new Date(album.createdAt).toLocaleDateString('en', { dateStyle: 'medium' }) : '—'}</strong></span><span><small>Last updated</small><strong>{album.updatedAt ? new Date(album.updatedAt).toLocaleDateString('en', { dateStyle: 'medium' }) : '—'}</strong></span></div><div className="content-detail-actions">{['Draft','Published','Archived'].filter(status => status !== album.status).map(status => <button className={`button${status === 'Published' ? ' primary' : ''}`} key={status} disabled={Boolean(changingStatus)} onClick={() => updateStatus(status)}><Icon name={status === 'Published' ? 'check' : status === 'Archived' ? 'archive' : 'edit'} />{changingStatus === status ? 'Updating…' : status === 'Draft' ? 'Move to Draft' : status === 'Archived' ? 'Archive' : 'Publish'}</button>)}</div></section>
    <section className="record-detail-card record-detail-copy"><small>About this album</small><p>{album.description || 'No description has been added for this album.'}</p></section>
    <section className="record-detail-card record-detail-gallery"><small>Album images</small>{images.length ? <div>{images.map(photo => <figure key={photo.id}><a href={mediaUrl(photo.imageUrl)} target="_blank" rel="noreferrer"><img src={mediaUrl(photo.imageUrl)} alt={photo.caption || album.albumName} /></a><figcaption>{photo.caption || 'Untitled photo'}</figcaption></figure>)}</div> : <div className="record-detail-empty"><Icon name="image" /><strong>No images in this album</strong></div>}</section>
  </div></div>;
}
