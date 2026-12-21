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
import { AdditionalWebsiteSections, WebsiteContentProvider } from './website-content'
import { AboutPage, CommitteePage, ConferencePage, ContactPage, GalleryPage, MembersPage, NoticeDetailPage, NoticesPage, PresidentMessagePage } from './pages'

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
        <AdditionalWebsiteSections />
      </main>
      <Footer />
    </div>
  )
}

function App() {
  const path = window.location.pathname.replace(/\/$/, '') || '/'
  const pages: Record<string, { key: string; Page: React.ComponentType }> = {
    '/about': { key: 'about', Page: AboutPage },
    '/committee': { key: 'committee', Page: CommitteePage },
    '/members': { key: 'members', Page: MembersPage },
    '/conference': { key: 'conference', Page: ConferencePage },
    '/notices': { key: 'notices', Page: NoticesPage },
    '/gallery': { key: 'gallery', Page: GalleryPage },
    '/contact': { key: 'contact', Page: ContactPage },
    '/president-message': { key: 'leadership', Page: PresidentMessagePage },
  }
  const route = path.startsWith('/notices/')
    ? { key: 'notice-detail', Page: NoticeDetailPage }
    : pages[path] ?? { key: 'home', Page: HomePage }
  return <WebsiteContentProvider page={route.key}><route.Page /></WebsiteContentProvider>
}

export default App
