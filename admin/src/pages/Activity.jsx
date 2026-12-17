import { useState, useEffect, useCallback } from 'react';
import { Icon } from '../components/ui/Icons';
import api from '../api/axios';

function statusClass(s) {
  return `status-${String(s ?? '').toLowerCase().replace(/\s+/g, '-')}`;
}

export default function Activity() {
  const [logs, setLogs] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/activity', {
        params: { pageNumber: page, pageSize, searchTerm: debouncedSearch || undefined },
      });
      const result = res?.data?.data ?? {};
      const arr = result.items ?? [];
      setLogs(arr);
      setTotalCount(result.totalCount ?? arr.length);
    } catch (e) {
      console.error(e);
      setLogs([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page, pageSize]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [debouncedSearch, pageSize]);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const pageNumbers = [...new Set([1, page - 1, page, page + 1, totalPages])]
    .filter(number => number >= 1 && number <= totalPages)
    .sort((left, right) => left - right);
  const filterControlsDisabled = !loading && totalCount === 0 && !debouncedSearch;

  useEffect(() => {
    if (!loading && totalCount > 0 && page > totalPages) setPage(totalPages);
  }, [loading, page, totalCount, totalPages]);

  const exportCsv = () => {
    const rows = [
      ['Actor', 'Action', 'Target', 'Time'],
      ...logs.map(l => [l.actor ?? l.user ?? '', l.action ?? l.description ?? '', l.target ?? '', l.createdAt ?? l.timestamp ?? '']),
    ];
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = 'activity-log.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  const getIconName = (log) => {
    const d = (log.action ?? log.description ?? '').toLowerCase();
    if (d.includes('publish')) return 'check';
    if (d.includes('upload')) return 'upload';
    if (d.includes('delete')) return 'trash';
    if (d.includes('create') || d.includes('add')) return 'plus';
    return 'edit';
  };

  return (
    <div className="page-enter">
      <header className="page-header">
        <div>
          <p className="eyebrow">System</p>
          <h1 className="page-title">Activity logs</h1>
          <p className="page-subtitle">A searchable record of workspace actions and administrative changes.</p>
        </div>
        <div className="page-actions">
          <button className="button" id="exportLogsBtn" disabled={filterControlsDisabled} onClick={exportCsv}>
            <Icon name="upload" />Export log
          </button>
        </div>
      </header>

      <section className="panel table-panel">
        <div className="toolbar">
          <div className="toolbar-left">
            <label className={`search-box${filterControlsDisabled ? ' is-disabled' : ''}`}>
              <Icon name="search" />
              <input
                id="logSearch"
                disabled={filterControlsDisabled}
                placeholder="Search activity…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </label>
          </div>
        </div>

        <div className={`data-table-wrap${!loading && logs.length === 0 ? ' empty-table-wrap' : ''}`}>
          <table className="data-table">
            <thead>
              <tr>
                <th></th>
                <th>Activity</th>
                <th>Actor</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody id="logRows">
              {loading ? (
                <tr><td colSpan={4}><div className="empty-search"><strong>Loading…</strong></div></td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan={4}>
                  <div className="empty-search">
                    <strong>{debouncedSearch ? 'No matching results' : 'No activity logged yet'}</strong>
                    {!debouncedSearch && 'Activity will appear here as actions are performed.'}
                  </div>
                </td></tr>
              ) : logs.map((log, idx) => (
                <tr key={log.id ?? idx}>
                  <td><span className="log-type"><Icon name={getIconName(log)} /></span></td>
                  <td className="title-cell">
                    <span className="log-detail">
                      <strong>{log.description ?? log.action ?? 'Action'}</strong>
                      <small>{log.module ?? 'Workspace'} · {log.action ?? 'Updated'}</small>
                    </span>
                  </td>
                  <td>{log.actor ?? log.user ?? log.userName ?? '—'}</td>
                  <td>{log.createdAt ? new Date(log.createdAt).toLocaleString() : log.timestamp ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && logs.length > 0 && <footer className="pagination activity-pagination">
          <span>{(page - 1) * pageSize + 1}-{Math.min(page * pageSize, totalCount)} of {totalCount}</span>
          <div className="pagination-buttons">
            <button aria-label="First page" disabled={page === 1} onClick={() => setPage(1)}>«</button>
            <button aria-label="Previous page" disabled={page === 1} onClick={() => setPage(current => current - 1)}>‹</button>
            {pageNumbers.map((number, index) => <span className="activity-page-number" key={number}>
              {index > 0 && number - pageNumbers[index - 1] > 1 && <em>…</em>}
              <button className={number === page ? 'active' : ''} onClick={() => setPage(number)}>{number}</button>
            </span>)}
            <button aria-label="Next page" disabled={page === totalPages} onClick={() => setPage(current => current + 1)}>›</button>
            <button aria-label="Last page" disabled={page === totalPages} onClick={() => setPage(totalPages)}>»</button>
          </div>
          <label className="activity-page-size">
            <select aria-label="Activity rows per page" value={pageSize} onChange={event => setPageSize(Number(event.target.value))}>
              {[10, 15, 20, 25].map(size => <option key={size} value={size}>{size} per page</option>)}
            </select>
            <span>{pageSize} per page</span><Icon name="chevron" />
          </label>
        </footer>}
      </section>
    </div>
  );
}
