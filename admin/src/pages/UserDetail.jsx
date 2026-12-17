import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getUserById } from '../api/users';
import './RecordDetail.css';

export default function UserDetail() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { let active = true; getUserById(id).then(value => active && setUser(value)).catch(() => active && setError('User could not be loaded.')); return () => { active = false; }; }, [id]);
  if (error) return <div className="record-detail-state">{error}</div>;
  if (!user) return <div className="record-detail-state">Loading user…</div>;
  const initials = user.fullName.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase();
  const fields = [['Full name', user.fullName], ['Email', user.email], ['Contact number', user.phoneNumber], ['Role', user.role], ['Status', user.isActive ? 'Active' : 'Inactive'], ['Address', user.address], ['Created', new Date(user.createdAt).toLocaleString()]];
  return <div className="record-detail-page page-enter"><div className="record-detail-shell">
    <section className="record-detail-banner record-detail-person-banner"><div className="record-detail-avatar">{initials}</div></section>
    <section className="record-detail-card"><div className="record-detail-heading"><div><h1>{user.fullName}</h1><p>{user.email}</p></div><div className="record-detail-badges"><span className="record-detail-pill">{user.role}</span><span className={`record-detail-pill ${user.isActive ? 'status-active' : 'status-inactive'}`}>{user.isActive ? 'Active' : 'Inactive'}</span></div></div><div className="record-detail-meta">{fields.filter(([label]) => !['Full name', 'Email', 'Role', 'Status', 'Address'].includes(label)).map(([label, value]) => <span key={label}><small>{label}</small><strong>{value || '—'}</strong></span>)}</div></section>
    <section className="record-detail-card record-detail-copy"><small>About this user</small><p>{user.address || 'Workspace user account and access information.'}</p></section>
  </div></div>;
}
