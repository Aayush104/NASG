import { useCallback, useMemo, useRef, useState } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { listWebsitePages, websiteQueryKey } from '../../api/website';
import { Icon } from '../ui/Icons';
import dashboardIcon from '../../assets/figma/dashboard.svg';
import newsIcon from '../../assets/figma/news.svg';
import eventsIcon from '../../assets/figma/events.svg';
import blogsIcon from '../../assets/figma/blogs.svg';
import announcementsIcon from '../../assets/figma/announcements.svg';
import conferencesIcon from '../../assets/figma/conferences.svg';
import albumsIcon from '../../assets/figma/albums.svg';
import membersIcon from '../../assets/figma/members.svg';
import userRolesIcon from '../../assets/figma/user-roles.svg';
import activityLogsIcon from '../../assets/figma/activity-logs.svg';
import sidebarToggleIcon from '../../assets/figma/sidebar-toggle.svg';
import crmMarkIcon from '../../assets/figma/crm-mark.svg';

const contentTabs = [
  { route: '/news', label: 'News', asset: newsIcon },
  { route: '/events', label: 'Events', asset: eventsIcon },
  { route: '/blogs', label: 'Blogs', asset: blogsIcon },
  { route: '/announcements', label: 'Announcement', asset: announcementsIcon },
  { route: '/conferences', label: 'Conferences', asset: conferencesIcon },
];

const systemTabs = [
  { route: '/users', label: 'User & Roles', asset: userRolesIcon },
  { route: '/activity', label: 'Activity Logs', asset: activityLogsIcon },
];

const routeLabel = (pathname) => {
  const labels = {
    '/': 'Dashboard', '/news': 'News', '/events': 'Events', '/blogs': 'Blogs',
    '/announcements': 'Announcement', '/conferences': 'Conferences', '/gallery': 'Gallery',
    '/membership': 'Membership', '/users': 'User Management', '/activity': 'Activity Logs',
  };
  const detail = pathname.match(/^\/(news|events|blogs|announcements|conferences|gallery|membership|users)\/[^/]+$/);
  const detailLabels = { news: 'News', events: 'Events', blogs: 'Blogs', announcements: 'Announcement', conferences: 'Conferences', gallery: 'Albums', membership: 'Members', users: 'User & Roles' };
  return detail ? detailLabels[detail[1]] : labels[pathname] ?? 'Dashboard';
};

function SidebarLink({ route, label, icon, asset, onClick, end = false }) {
  return (
    <NavLink to={route} end={end} title={label} aria-label={label} className={({ isActive }) => `figma-nav-item${isActive ? ' active' : ''}`} onClick={onClick}>
      {asset ? <img className="figma-nav-asset" src={asset} alt="" /> : <Icon name={icon} />}<span>{label}</span>
    </NavLink>
  );
}

export default function AppShell() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const canEditWebsite = ['Admin', 'Editor'].includes(auth?.role);
  const { data: managedPages } = useQuery({
    queryKey: websiteQueryKey, queryFn: listWebsitePages, enabled: canEditWebsite,
  });
  const isWebsitePage = location.pathname.startsWith('/website-pages');
  const [toast, setToast] = useState({ show: false, message: '' });
  const toastTimer = useRef(null);
  const isNewsPage = location.pathname === '/news';
  const usesNewsCanvas = ['/', '/news', '/events', '/blogs', '/announcements', '/conferences', '/gallery', '/membership', '/users', '/activity'].includes(location.pathname) || /^\/(news|events|blogs|announcements|conferences|gallery|membership|users)\/[^/]+$/.test(location.pathname);
  const initials = auth?.username ? auth.username.slice(0, 2).toUpperCase() : 'AD';
  const closeSidebar = () => setSidebarOpen(false);
  const toggleSidebar = () => {
    if (window.matchMedia('(max-width: 900px)').matches) setSidebarOpen(open => !open);
    else setSidebarCollapsed(collapsed => !collapsed);
  };
  const signOut = () => {
    logout();
    navigate('/login/admin', { replace: true });
  };
  const notify = useCallback((message) => {
    setToast({ show: true, message });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(current => ({ ...current, show: false })), 2600);
  }, []);
  const outletContext = useMemo(() => ({ notify }), [notify]);

  return (
    <>
      <div className={`app-shell figma-shell${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}>
        <aside className={`sidebar figma-sidebar${sidebarOpen ? ' open' : ''}${sidebarCollapsed ? ' collapsed' : ''}`} aria-label="CMS navigation">
          <header className="figma-sidebar-header">
            <button className="figma-workspace" onClick={() => { navigate('/'); closeSidebar(); }} aria-label="Go to dashboard">
              <span className="figma-workspace-mark"><img src={crmMarkIcon} alt="" /></span>
              <span className="figma-workspace-copy"><strong>CRM</strong><small>Content Management</small></span>
            </button>
            <button className="figma-sidebar-toggle" type="button" onClick={toggleSidebar} aria-label={sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation'} title={sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation'}><img src={sidebarToggleIcon} alt="" /></button>
            <button className="icon-button mobile-close" onClick={closeSidebar} aria-label="Close navigation"><Icon name="close" /></button>
          </header>

          <nav className="figma-side-nav" aria-label="Admin navigation">
            <div className="figma-nav-group figma-dashboard-group">
              <SidebarLink route="/" end label="Dashboard" asset={dashboardIcon} onClick={closeSidebar} />
            </div>

            {canEditWebsite && (
              <section className="figma-nav-group">
                <SidebarLink route="/website-pages" end label="Website Pages" asset={newsIcon} onClick={closeSidebar} />
                <details open={isWebsitePage}>
                  <summary className="figma-nav-label website-nav-label">Pages and layout</summary>
                  {managedPages?.map(page => <SidebarLink key={page.key} route={'/website-pages/' + page.key}
                    label={page.label} asset={newsIcon} end onClick={closeSidebar} />)}
                </details>
              </section>
            )}

            <section className="figma-nav-group">
              <p className="figma-nav-label">Content</p>
              {contentTabs.map(tab => <SidebarLink key={tab.route} {...tab} onClick={closeSidebar} />)}
            </section>

            <section className="figma-nav-group">
              <p className="figma-nav-label">Gallery</p>
              <SidebarLink route="/gallery" end label="Albums" asset={albumsIcon} onClick={closeSidebar} />
            </section>

            {canEditWebsite && <section className="figma-nav-group">
              <p className="figma-nav-label">Membership</p>
              <SidebarLink route="/membership" end label="Members" asset={membersIcon} onClick={closeSidebar} />
            </section>}

            <section className="figma-nav-group figma-system-group">
              <p className="figma-nav-label">System</p>
              {systemTabs.map(tab => <SidebarLink key={tab.label} {...tab} end onClick={closeSidebar} />)}
            </section>
          </nav>

          <footer className="figma-sidebar-footer">
            <div className="figma-profile" title="Signed-in account">
              <span className="figma-profile-avatar">{initials}</span><strong>{auth?.username ?? 'Admin'}</strong><Icon name="more" />
            </div>
          </footer>
        </aside>

        <div className="main-shell">
          <header className={`topbar${isNewsPage ? ' news-topbar' : ''}`}>
            <div className="topbar-left">
              <div className="crumb"><span>CRM</span><Icon name="chevron" />{isNewsPage && <><span>Content</span><Icon name="chevron" /></>}<strong>{isWebsitePage ? 'Website Pages' : routeLabel(location.pathname)}</strong></div>
            </div>
            <div className="topbar-actions">
              <span className="avatar" aria-label="Account">{initials}</span>
              <button className="icon-button signout-button" type="button" aria-label="Sign out" title="Sign out" onClick={signOut}><Icon name="signout" /></button>
            </div>
          </header>
          <main id="appView" className={`app-view${usesNewsCanvas ? ' news-app-view' : ''}${location.pathname === '/' ? ' dashboard-app-view' : ''}`} tabIndex="-1"><Outlet key={location.key} context={outletContext} /></main>
        </div>
      </div>
      <div className={`mobile-overlay${sidebarOpen ? ' open' : ''}`} onClick={closeSidebar} />
      <div className={`toast${toast.show ? ' show' : ''}`} role="status"><span className="toast-icon"><Icon name="check" /></span><span>{toast.message}</span></div>
    </>
  );
}
