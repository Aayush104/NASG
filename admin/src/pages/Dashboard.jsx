import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Icon } from '../components/ui/Icons';
import { getDashboard } from '../api/dashboard';
import './DashboardFigma.css';
import './DashboardChart.css';

const initial = {
  publishedContent: 0, draftContent: 0, archivedContent: 0,
  publishedThisMonth: 0, draftThisMonth: 0, activeMembers: 0,
  upcomingEventsCount: 0, contentPipeline: { published: 0, draft: 0, archived: 0 },
  contentActivity: [], upcomingEvents: [], membershipApplications: [], needsAttention: [], recentActivity: [],
};

const formatDate = value => new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short' }).format(new Date(value));
const formatTime = value => {
  if (!value) return '';
  const date = new Date(value);
  const diff = Math.max(0, Date.now() - date.getTime());
  if (diff < 60_000) return 'Just now';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return formatDate(value);
};

function EmptyState({ icon, title, detail }) {
  return <div className="dashboard-empty"><span><Icon name={icon} /></span><strong>{title}</strong><small>{detail}</small></div>;
}

function MiniTrend({ tone = 'blue', values = [2, 3, 2, 5, 4, 6, 7] }) {
  const safeValues = values.length > 1 ? values : [0, ...(values.length ? values : [0])];
  const max = Math.max(...safeValues, 1);
  const points = safeValues.map((value, index) => `${index * (100 / (safeValues.length - 1))},${24 - (value / max) * 20}`).join(' ');
  return <svg className={`metric-trend ${tone}`} viewBox="0 0 100 28" preserveAspectRatio="none"><polyline points={points} /></svg>;
}

function MetricCard({ label, value, icon, detail, tone, trend }) {
  return <article className="dashboard-metric"><div className="metric-top"><div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div><i className={tone}><Icon name={icon} /></i></div><MiniTrend tone={tone} values={trend} /></article>;
}

function ActivityChart({ points }) {
  const [activeIndex, setActiveIndex] = useState(null);
  const width = 820;
  const height = 210;
  const pad = { left: 34, right: 14, top: 12, bottom: 30 };
  const max = Math.max(4, ...points.flatMap(point => [point.published, point.draft]));
  const position = (value, index) => ({ x: pad.left + index * ((width - pad.left - pad.right) / Math.max(1, points.length - 1)), y: pad.top + (height - pad.top - pad.bottom) * (1 - value / max) });
  const pathFor = key => {
    const chartPoints = points.map((point, index) => position(point[key], index));
    if (!chartPoints.length) return '';
    return chartPoints.slice(1).reduce((path, current, index) => {
      const previous = chartPoints[index];
      const middleX = (previous.x + current.x) / 2;
      return `${path} C ${middleX.toFixed(1)} ${previous.y.toFixed(1)}, ${middleX.toFixed(1)} ${current.y.toFixed(1)}, ${current.x.toFixed(1)} ${current.y.toFixed(1)}`;
    }, `M ${chartPoints[0].x.toFixed(1)} ${chartPoints[0].y.toFixed(1)}`);
  };
  const areaFor = key => {
    const first = position(points[0][key], 0);
    const last = position(points.at(-1)[key], points.length - 1);
    const baseline = height - pad.bottom;
    return `${pathFor(key)} L ${last.x.toFixed(1)} ${baseline} L ${first.x.toFixed(1)} ${baseline} Z`;
  };
  const labelIndexes = [...new Set([0, 7, 14, 21, points.length - 1])].filter(index => index >= 0 && index < points.length);
  if (!points.length) return <EmptyState icon="chart" title="No activity to chart" detail="Draft and published content will appear here." />;
  const activePoint = activeIndex == null ? null : points[activeIndex];
  const activePosition = activePoint ? position(Math.max(activePoint.published, activePoint.draft), activeIndex) : null;
  const onPointerMove = event => {
    const rect = event.currentTarget.getBoundingClientRect();
    const chartX = ((event.clientX - rect.left) / rect.width) * width;
    const step = (width - pad.left - pad.right) / Math.max(1, points.length - 1);
    setActiveIndex(Math.max(0, Math.min(points.length - 1, Math.round((chartX - pad.left) / step))));
  };
  return <div className="activity-chart-wrap">
    {activePoint && <div className="chart-tooltip" style={{ left: `${(activePosition.x / width) * 100}%`, top: `${Math.max(4, (activePosition.y / height) * 100 - 4)}%` }}><strong>{formatDate(activePoint.date)}</strong><span><i className="published" />Published <b>{activePoint.published}</b></span><span><i className="draft" />Drafts <b>{activePoint.draft}</b></span></div>}
    <svg className="activity-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Published and drafted content over the last 30 days" onPointerMove={onPointerMove} onPointerLeave={() => setActiveIndex(null)}>
    <defs>
      <linearGradient id="publishedArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6545e9" stopOpacity=".18" /><stop offset="100%" stopColor="#6545e9" stopOpacity="0" /></linearGradient>
      <linearGradient id="draftArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#aeb5c1" stopOpacity=".16" /><stop offset="100%" stopColor="#aeb5c1" stopOpacity="0" /></linearGradient>
    </defs>
    {[0, .25, .5, .75, 1].map(mark => { const y = pad.top + (height - pad.top - pad.bottom) * mark; return <g key={mark}><line x1={pad.left} x2={width - pad.right} y1={y} y2={y} /><text x="3" y={y + 4}>{Math.round(max * (1 - mark))}</text></g>; })}
    <path className="chart-area draft" d={areaFor('draft')} /><path className="chart-area published" d={areaFor('published')} />
    <path className="chart-line draft" d={pathFor('draft')} /><path className="chart-line published" d={pathFor('published')} />
    {activePoint && <g><line className="chart-guide" x1={activePosition.x} x2={activePosition.x} y1={pad.top} y2={height - pad.bottom} /><circle className="chart-active-halo" cx={position(activePoint.draft, activeIndex).x} cy={position(activePoint.draft, activeIndex).y} r="6" /><circle className="chart-dot draft" cx={position(activePoint.draft, activeIndex).x} cy={position(activePoint.draft, activeIndex).y} r="3" /><circle className="chart-active-halo published" cx={position(activePoint.published, activeIndex).x} cy={position(activePoint.published, activeIndex).y} r="6" /><circle className="chart-dot published" cx={position(activePoint.published, activeIndex).x} cy={position(activePoint.published, activeIndex).y} r="3" /></g>}
    {['draft', 'published'].map(key => { const end = position(points.at(-1)[key], points.length - 1); return <circle className={`chart-endpoint ${key}`} key={key} cx={end.x} cy={end.y} r="3" />; })}
    {labelIndexes.map(index => <text className="chart-date" key={points[index].date} x={position(0, index).x} y={height - 5} textAnchor={index === 0 ? 'start' : index === points.length - 1 ? 'end' : 'middle'}>{formatDate(points[index].date)}</text>)}
  </svg></div>;
}

function ListCard({ title, action, onAction, children, className = '' }) {
  return <article className={`dashboard-card dashboard-list-card ${className}`}><header><h2>{title}</h2>{action && <button onClick={onAction}>{action}<Icon name="arrow" /></button>}</header>{children}</article>;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(true);
  const [contentType, setContentType] = useState('All content types');
  useEffect(() => { let current = true; getDashboard().then(response => { if (current) setData({ ...initial, ...response }); }).catch(() => { if (current) setData(initial); }).finally(() => { if (current) setLoading(false); }); return () => { current = false; }; }, []);

  const activityTypes = useMemo(() => [...new Set(data.contentActivity.map(point => point.contentType))], [data.contentActivity]);
  const activitySeries = useMemo(() => {
    const grouped = new Map();
    data.contentActivity.filter(point => contentType === 'All content types' || point.contentType === contentType).forEach(point => {
      const day = String(point.date).slice(0, 10);
      const current = grouped.get(day) ?? { date: point.date, published: 0, draft: 0 };
      current.published += point.published; current.draft += point.draft; grouped.set(day, current);
    });
    return [...grouped.values()].sort((left, right) => new Date(left.date) - new Date(right.date));
  }, [contentType, data.contentActivity]);
  const lastSeven = key => activitySeries.slice(-7).map(point => point[key]);
  const metrics = [
    { label: 'Published Content', value: data.publishedContent, icon: 'file', detail: `+${data.publishedThisMonth} this month`, tone: 'blue', trend: lastSeven('published') },
    { label: 'Draft Content', value: data.draftContent, icon: 'edit', detail: 'Ready for review and publishing', tone: 'orange', trend: lastSeven('draft') },
    { label: 'Upcoming Events', value: data.upcomingEventsCount, icon: 'calendar', detail: 'Published events from today', tone: 'violet', trend: data.upcomingEvents.slice(0, 5).map((_, index) => index + 1) },
    { label: 'Active Members', value: data.activeMembers, icon: 'users', detail: 'Currently active memberships', tone: 'green', trend: [2, 2, 3, 3, 4, 4, Math.max(1, data.activeMembers)] },
  ];
  const pipeline = [
    { label: 'Published', value: data.contentPipeline?.published ?? 0, tone: 'published' },
    { label: 'Draft', value: data.contentPipeline?.draft ?? 0, tone: 'draft' },
    { label: 'Archived', value: data.contentPipeline?.archived ?? 0, tone: 'archived' },
  ];
  const pipelineTotal = Math.max(1, pipeline.reduce((sum, item) => sum + item.value, 0));
  const quickActions = [
    { label: 'New article', detail: 'Create a news draft', icon: 'file', route: '/news', state: { create: true } },
    { label: 'Create event', detail: 'Add an upcoming event', icon: 'calendar', route: '/events', state: { create: true } },
    { label: 'Post announcement', detail: 'Share a site update', icon: 'bell', route: '/announcements', state: { create: true } },
    { label: 'Write blog', detail: 'Start a new blog post', icon: 'spark', route: '/blogs', state: { create: true } },
    { label: 'Add album', detail: 'Upload gallery images', icon: 'gallery', route: '/gallery', state: { create: true } },
  ];

  return <motion.div className="figma-dashboard" initial={reduceMotion ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .24, ease: 'easeOut' }}>
    <header className="dashboard-heading"><h1>Good day, Admin</h1><p>Here’s what’s happening across your website today.</p></header>
    <motion.section className="dashboard-metrics" initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: reduceMotion ? 0 : .035 } } }}>{metrics.map(metric => <motion.div key={metric.label} variants={{ hidden: { opacity: 0, y: 3 }, visible: { opacity: 1, y: 0, transition: { duration: .2 } } }}><MetricCard {...metric} value={loading ? '—' : metric.value} /></motion.div>)}</motion.section>

    <section className="dashboard-analytics">
      <article className="dashboard-card chart-card"><header><div><h2>Content activity</h2><p>Published vs. drafted over last 30 days</p></div><select value={contentType} onChange={event => setContentType(event.target.value)}><option>All content types</option>{activityTypes.map(type => <option key={type}>{type}</option>)}</select></header>{loading ? <EmptyState icon="chart" title="Loading activity…" detail="Preparing the last 30 days." /> : <ActivityChart points={activitySeries} />}<div className="chart-legend"><span><i className="published" />Published</span><span><i className="draft" />Drafts</span></div></article>
      <article className="dashboard-card pipeline-card"><header><div><h2>Content pipeline</h2><p>Editorial status across all content</p></div></header><div className="pipeline-list">{pipeline.map(item => <div className="pipeline-item" key={item.label}><div><span><i className={item.tone} />{item.label}</span><strong>{loading ? '—' : item.value}</strong></div><div className="pipeline-track"><i className={item.tone} style={{ width: `${(item.value / pipelineTotal) * 100}%` }} /></div><small>{Math.round((item.value / pipelineTotal) * 100)}% of content</small></div>)}</div></article>
    </section>

    <section className="dashboard-middle-grid">
      <ListCard title="Needs attention" className="attention-card">{loading ? <EmptyState icon="bell" title="Checking…" detail="Reviewing editorial tasks." /> : data.needsAttention.length === 0 ? <EmptyState icon="check" title="All caught up" detail="There are no items requiring attention." /> : <div className="dashboard-simple-list">{data.needsAttention.slice(0, 5).map(item => <button key={item.label} onClick={() => navigate(item.route)}><i><Icon name={item.label.includes('Application') ? 'users' : item.label.includes('Archived') ? 'archive' : 'file'} /></i><span><strong>{item.label}</strong><small>{item.detail}</small></span><b>{item.count}</b><Icon name="chevron" /></button>)}</div>}</ListCard>
      <ListCard title="Quick actions"><div className="quick-action-list">{quickActions.map(action => <button key={action.label} onClick={() => navigate(action.route, { state: action.state })}><i><Icon name={action.icon} /></i><span><strong>{action.label}</strong><small>{action.detail}</small></span><Icon name="chevron" /></button>)}</div></ListCard>
    </section>

    <section className="dashboard-bottom-grid">
      <ListCard title="Upcoming events" action="All events" onAction={() => navigate('/events')}>{loading ? <EmptyState icon="calendar" title="Loading events…" detail="Retrieving the upcoming schedule." /> : data.upcomingEvents.length === 0 ? <EmptyState icon="calendar" title="No upcoming events" detail="Published future events will appear here." /> : <div className="dashboard-compact-list">{data.upcomingEvents.slice(0, 5).map(event => <button key={event.id} onClick={() => navigate(`/events/${event.id}`)}><span><strong>{event.title}</strong><small>{formatDate(event.eventDate)} · {event.location || 'Location to be confirmed'}</small></span><Icon name="chevron" /></button>)}</div>}</ListCard>
      <ListCard title="Membership applications" action="Review" onAction={() => navigate('/membership')}>{loading ? <EmptyState icon="users" title="Loading applications…" detail="Retrieving membership submissions." /> : data.membershipApplications.length === 0 ? <EmptyState icon="users" title="No pending applications" detail="New applications will appear here." /> : <div className="dashboard-compact-list member-list">{data.membershipApplications.slice(0, 5).map(member => <button key={member.id} onClick={() => navigate(`/membership/${member.id}`)}><span><strong>{member.fullName}</strong><small>{member.membershipType || 'Membership application'}</small></span><b>{member.status === 'UnderReview' ? 'Under review' : 'Submitted'}</b></button>)}</div>}</ListCard>
      <ListCard title="Recent activity" action="Full log" onAction={() => navigate('/activity')}>{loading ? <EmptyState icon="log" title="Loading activity…" detail="Retrieving the latest changes." /> : data.recentActivity.length === 0 ? <EmptyState icon="log" title="No activity yet" detail="Workspace actions will appear here." /> : <div className="dashboard-compact-list activity-list">{data.recentActivity.slice(0, 5).map(log => <button key={log.id} onClick={() => navigate('/activity')}><i><Icon name={log.action === 'Created' ? 'plus' : log.action === 'Deleted' ? 'trash' : 'edit'} /></i><span><strong>{log.description}</strong><small>{log.actor || log.module} · {formatTime(log.createdAt)}</small></span></button>)}</div>}</ListCard>
    </section>
  </motion.div>;
}
