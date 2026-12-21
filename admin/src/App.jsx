import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './router/ProtectedRoute';
import AppShell from './components/layout/AppShell';
import Login from './pages/Login';
import News from './pages/News';
import ContentPage from './pages/content/ContentPage';
import ContentDetailPage from './pages/content/ContentDetailPage';
import Gallery from './pages/Gallery';
import Membership from './pages/Membership';
import MemberDetail from './pages/MemberDetail';
import Users from './pages/Users';
import UserDetail from './pages/UserDetail';
import AlbumDetail from './pages/AlbumDetail';
import Reports from './pages/Reports';
import Activity from './pages/Activity';
import Settings from './pages/Settings';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Website = lazy(() => import('./pages/Website'));
const WebsiteEnquiries = lazy(() => import('./pages/WebsiteEnquiries'));

export default function App() {
  return (
    <AuthProvider>
      <Suspense fallback={<div className="route-loading">Loading…</div>}><Routes>
        {/* Public */}
        <Route path="/login/admin" element={<Login />} />

        {/* Protected — wrapped in AppShell */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/website" element={<Website />} />
            <Route path="/website/enquiries" element={<WebsiteEnquiries />} />
            <Route path="/news" element={<News />} />
            <Route path="/news/:id" element={<ContentDetailPage type="news" />} />
            <Route path="/events" element={<ContentPage type="events" />} />
            <Route path="/events/:id" element={<ContentDetailPage type="events" />} />
            <Route path="/blogs" element={<ContentPage type="blogs" />} />
            <Route path="/blogs/:id" element={<ContentDetailPage type="blogs" />} />
            <Route path="/announcements" element={<ContentPage type="announcements" />} />
            <Route path="/announcements/:id" element={<ContentDetailPage type="announcements" />} />
            <Route path="/conferences" element={<ContentPage type="conferences" />} />
            <Route path="/conferences/:id" element={<ContentDetailPage type="conferences" />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/gallery/:id" element={<AlbumDetail />} />
            <Route path="/membership" element={<Membership />} />
            <Route path="/membership/:id" element={<MemberDetail />} />
            <Route path="/users" element={<Users />} />
            <Route path="/users/:id" element={<UserDetail />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/activity" element={<Activity />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes></Suspense>
    </AuthProvider>
  );
}
