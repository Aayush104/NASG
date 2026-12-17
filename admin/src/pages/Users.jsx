import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { Icon } from '../components/ui/Icons';
import { changeUserStatus, createUser, getRoles, getUsers, updateUser } from '../api/users';
import './Users.css';

const emptyForm = { fullName: '', email: '', phoneNumber: '', address: '', role: 'Editor', password: '', isActive: true };

export default function Users() {
  const navigate = useNavigate();
  const { notify = () => {} } = useOutletContext() || {};
  const [data, setData] = useState({ items: [], totalCount: 0, totalPages: 0 });
  const [roles, setRoles] = useState([]);
  const [filters, setFilters] = useState({ search: '', status: '', sortDirection: 'desc', page: 1, pageSize: 10 });
  const [loading, setLoading] = useState(true);
  const [drawer, setDrawer] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [menuId, setMenuId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { setData(await getUsers(filters)); }
    catch { setData({ items: [], totalCount: 0, totalPages: 0 }); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { getRoles().then(setRoles).catch(() => setRoles(['Admin', 'Editor', 'Viewer'])); }, []);
  useEffect(() => {
    if (!menuId) return undefined;
    const close = () => setMenuId(null);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, [menuId]);

  const pages = useMemo(() => Array.from({ length: data.totalPages || 0 }, (_, index) => index + 1), [data.totalPages]);
  const hasActiveFilters = Boolean(filters.search.trim() || filters.status);
  const filterControlsDisabled = !loading && data.totalCount === 0 && !hasActiveFilters;
  const openCreate = () => { setForm({ ...emptyForm, role: roles.includes('Editor') ? 'Editor' : roles[0] || 'Admin' }); setError(''); setDrawer({ mode: 'create' }); };
  const openEdit = (user) => {
    setForm({ fullName: user.fullName, email: user.email, phoneNumber: user.phoneNumber || '', address: user.address || '', role: user.role, password: '', isActive: user.isActive });
    setError(''); setDrawer({ mode: 'edit', user });
  };

  const submit = async (event) => {
    event.preventDefault(); setSaving(true); setError('');
    try {
      const payload = { ...form };
      if (drawer.mode === 'edit') { delete payload.password; await updateUser(drawer.user.id, payload); }
      else await createUser(payload);
      notify(drawer.mode === 'edit' ? 'User updated.' : 'User created.');
      setDrawer(null); await load();
    } catch (requestError) {
      setError(requestError?.response?.data?.errors?.join(' ') || requestError?.response?.data?.message || 'The user could not be saved.');
    } finally { setSaving(false); }
  };

  const toggleStatus = async (user) => {
    setMenuId(null);
    try { await changeUserStatus(user.id, !user.isActive); notify(`User ${user.isActive ? 'deactivated' : 'activated'}.`); await load(); }
    catch (requestError) { notify(requestError?.response?.data?.message || 'Status could not be changed.'); }
  };

  return <div className="users-page page-enter">
    <header className="users-header"><h1>User Management</h1><p>Manage users, roles, access, and account status.</p></header>
    <section className="users-panel">
      <div className="users-toolbar">
        <div className="users-filters">
          <button className="compact-control" disabled={filterControlsDisabled}><Icon name="filter" />Filter</button>
          <select aria-label="Status" disabled={filterControlsDisabled} value={filters.status} onChange={(event) => setFilters((value) => ({ ...value, status: event.target.value, page: 1 }))}>
            <option value="">Status</option><option value="true">Active</option><option value="false">Inactive</option>
          </select>
          <button className="compact-control" disabled={filterControlsDisabled} onClick={() => setFilters((value) => ({ ...value, sortDirection: value.sortDirection === 'asc' ? 'desc' : 'asc' }))}>Sort <span>⇅</span></button>
        </div>
        <div className="users-actions">
          <label className={`users-search${filterControlsDisabled ? ' is-disabled' : ''}`}><Icon name="search" /><input disabled={filterControlsDisabled} placeholder="Search" value={filters.search}
            onChange={(event) => setFilters((value) => ({ ...value, search: event.target.value, page: 1 }))} /></label>
          <button className="button primary users-new" onClick={openCreate}><Icon name="plus" />New User</button>
        </div>
      </div>
      <div className={`users-table-wrap${data.items.length ? '' : ' empty'}`}>
        <table className="users-table"><thead><tr><th>User</th><th>Contact No.</th><th>Role</th><th>Email</th><th>Status</th><th>Address</th><th>Action</th></tr></thead>
          <tbody>{loading ? <tr className="empty-row"><td colSpan="7"><div className="users-empty">Loading users…</div></td></tr>
            : data.items.length === 0 ? <tr className="empty-row"><td colSpan="7"><div className="users-empty"><span><Icon name="users" /></span><strong>No users found</strong><small>New users will appear here after they are added.</small></div></td></tr>
            : data.items.map((user) => <tr key={user.id}>
              <td><div className="user-identity"><span>{user.fullName.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</span><div><strong>{user.fullName}</strong><small>Added {new Date(user.createdAt).toLocaleDateString()}</small></div></div></td>
              <td>{user.phoneNumber || '—'}</td><td><span className="user-role">{user.role}</span></td><td>{user.email}</td>
              <td><span className={`user-status ${user.isActive ? 'active' : 'inactive'}`}><i />{user.isActive ? 'Active' : 'Inactive'}</span></td>
              <td className="address-cell">{user.address || '—'}</td>
              <td><div className="user-row-actions"><button aria-label="View user" onClick={() => navigate(`/users/${user.id}`)}><Icon name="eye" /></button><button aria-label="Edit user" onClick={() => openEdit(user)}><Icon name="edit" /></button>
                <button className={menuId === user.id ? 'selected' : ''} aria-label="More actions" onClick={(event) => { event.stopPropagation(); setMenuId((id) => id === user.id ? null : user.id); }}><Icon name="more" /></button>
                {menuId === user.id && <div className="user-action-menu" onClick={(event) => event.stopPropagation()}><button onClick={() => openEdit(user)}><Icon name="edit" />Edit user</button><button onClick={() => toggleStatus(user)}><Icon name={user.isActive ? 'archive' : 'check'} />{user.isActive ? 'Deactivate' : 'Activate'}</button></div>}
              </div></td>
            </tr>)}</tbody></table>
      </div>
      {data.items.length > 0 && <footer className="users-pagination"><label><select value={filters.pageSize} onChange={(event) => setFilters((value) => ({ ...value, pageSize: Number(event.target.value), page: 1 }))}>{[10,15,20,25].map((size) => <option key={size}>{size}</option>)}</select> per page</label>
        <div>{pages.map((page) => <button key={page} className={page === filters.page ? 'active' : ''} onClick={() => setFilters((value) => ({ ...value, page }))}>{page}</button>)}</div></footer>}
    </section>
    {drawer && <div className="drawer-layer open" onMouseDown={(event) => { if (event.target === event.currentTarget) setDrawer(null); }}>
      <aside className="user-drawer" role="dialog" aria-modal="true"><header><div><h2>{drawer.mode === 'edit' ? 'Edit User' : 'New User'}</h2><p>{drawer.mode === 'edit' ? 'Update account details, role, and access.' : 'Create a user and assign workspace access.'}</p></div><button onClick={() => setDrawer(null)} aria-label="Close"><Icon name="close" /></button></header>
        <form onSubmit={submit} autoComplete="off"><div className="user-form-body">
          <label><span>Full Name *</span><input required autoComplete="off" value={form.fullName} onChange={(event) => setForm((value) => ({ ...value, fullName: event.target.value }))} /></label>
          <label><span>Email *</span><input required type="email" autoComplete="off" value={form.email} onChange={(event) => setForm((value) => ({ ...value, email: event.target.value }))} /></label>
          <label><span>Contact No.</span><input value={form.phoneNumber} onChange={(event) => setForm((value) => ({ ...value, phoneNumber: event.target.value }))} /></label>
          <label><span>Role *</span><select required value={form.role} onChange={(event) => setForm((value) => ({ ...value, role: event.target.value }))}>{roles.map((role) => <option key={role}>{role}</option>)}</select></label>
          <label className="full"><span>Address</span><textarea value={form.address} onChange={(event) => setForm((value) => ({ ...value, address: event.target.value }))} /></label>
          {drawer.mode === 'create' && <label className="full"><span>Temporary Password *</span><input required type="password" minLength="8" autoComplete="new-password" value={form.password} onChange={(event) => setForm((value) => ({ ...value, password: event.target.value }))} /></label>}
          <label className="user-active-toggle"><input type="checkbox" checked={form.isActive} onChange={(event) => setForm((value) => ({ ...value, isActive: event.target.checked }))} /><span>Active account</span></label>
          {error && <p className="auth-error full">{error}</p>}
        </div><footer><button type="button" className="button" onClick={() => setDrawer(null)}>Cancel</button><button type="submit" className="button primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button></footer></form>
      </aside>
    </div>}
  </div>;
}
