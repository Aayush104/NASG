import { WebsiteProvider } from './website'
import './App.css'
import './Pages.css'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { AboutSection } from './components/AboutSection'
import { PresidentSection } from './components/PresidentSection'
import { SecretarySection } from './components/SecretarySection'
import { ConferenceSection } from './components/ConferenceSection'
import { NoticesSection } from './components/NoticesSection'
import { GallerySection } from './components/GallerySection'
import { ContactSection } from './components/ContactSection'
import { Footer } from './components/Footer'
import { AboutPage, CommitteePage, ConferencePage, PreviousConferencePage, ContactPage, GalleryPage, MembersPage, NoticeDetailPage, NoticesPage, PresidentMessagePage } from './pages'

function HomePage() {
  return (
    <div className="site-shell">
      <Header />
      <main>
        <Hero />
        <AboutSection />
        <PresidentSection />
        <SecretarySection />
        <ConferenceSection />
        <NoticesSection />
        <GallerySection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  )
}

function SiteRoutes() {
  const path = window.location.pathname.replace(/\/$/, '') || '/'
  const pages: Record<string, React.ComponentType> = {
    '/about': AboutPage,
    '/committee': CommitteePage,
    '/members': MembersPage,
    '/conference': ConferencePage,
    '/conference/2024': PreviousConferencePage,
    '/notices': NoticesPage,
    '/gallery': GalleryPage,
    '/contact': ContactPage,
    '/president-message': PresidentMessagePage,
  }
  // Dynamic notice detail routing: any /notices/... path
  if (path.startsWith('/notices/') && path !== '/notices') {
    return <NoticeDetailPage />
  }
  const RoutedPage = pages[path]
  return RoutedPage ? <RoutedPage /> : <HomePage />
}

export default function App() {
  return <WebsiteProvider><SiteRoutes /></WebsiteProvider>
}
