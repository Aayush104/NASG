import { createContext, useContext, useEffect, useState, type ComponentProps, type ReactNode } from 'react'
import catalog from '../../backend/src/website/content-catalog.json'

type CatalogField = { value: unknown }
type Catalog = Record<string, { groups: Record<string, { fields: Record<string, CatalogField> }> }>
type Section = { id: string; heading: string; text: string; image: string; description: string }
type PageContent = { fields: Record<string, unknown>; hidden: string[]; sections: Section[] }
type PublishedPages = Record<string, PageContent>
const definitions: Catalog = catalog
const WebsiteContext = createContext<{ key: string; pages: PublishedPages }>({ key: 'home', pages: {} })
const apiBase = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')

export function websiteImageUrl(value: unknown): string {
  if (typeof value !== 'string') return ''
  if (/^https:\/\//i.test(value)) return value
  if (!/^\/(assets|figma|uploads)\/[a-z0-9_./-]+\.(png|webp|avif|jpe?g|gif|svg)$/i.test(value) || value.split('/').includes('..')) return ''
  return value.startsWith('/uploads/') ? new URL(value, new URL(apiBase, window.location.origin)).href : value
}

export function websiteLink(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value) return undefined
  if (/^https:\/\//i.test(value) || /^\/(?![/\\])[^\\\s]*$|^#[\w-]*$|^mailto:[\w.+-]+@[\w.-]+$|^tel:\+?[\d-]{6,18}$/i.test(value)) return value
  return undefined
}

export function WebsiteContentProvider({ page, children }: { page: string; children: ReactNode }) {
  const [pages, setPages] = useState<PublishedPages>({})
  useEffect(() => {
    let controller: AbortController | undefined
    const reload = () => {
      controller?.abort()
      const current = new AbortController()
      controller = current
      fetch(apiBase + '/website/public/' + encodeURIComponent(page), { signal: current.signal })
        .then((response) => response.ok ? response.json() : null)
        .then((body) => { if (body?.success && !current.signal.aborted) setPages(body.data) })
        .catch(() => { /* The shipped page copy remains available offline. */ })
    }
    reload()
    window.addEventListener('focus', reload)
    return () => { controller?.abort(); window.removeEventListener('focus', reload) }
  }, [page])
  return <WebsiteContext.Provider value={{ key: page, pages }}>{children}</WebsiteContext.Provider>
}

export function useCurrentWebsitePage() {
  return useContext(WebsiteContext).key
}

export function useWebsiteContent(page: string) {
  const content = useContext(WebsiteContext).pages[page]
  const value = (id: string) => {
    const [group, field] = id.split('.')
    return content?.fields[id] ?? definitions[page]?.groups[group]?.fields[field]?.value
  }
  return {
    text: (id: string) => String(value(id) ?? ''),
    link: (id: string) => websiteLink(value(id)),
    image: (id: string) => websiteImageUrl(value(id)),
    data: <T,>(id: string) => value(id) as T,
    show: (group: string) => !content?.hidden.includes(group),
  }
}

export function WebsiteImage({ src, alt, ...props }: ComponentProps<'img'>) {
  return src ? <img {...props} src={src} alt={alt ?? ''} /> : null
}

export function AdditionalWebsiteSections() {
  const { key, pages } = useContext(WebsiteContext)
  return pages[key]?.sections.map((section) => (
    <section className="managed-content-section" key={section.id}>
      <div className="container">
        {section.heading && <h2>{section.heading}</h2>}
        {section.text && <p>{section.text}</p>}
        <WebsiteImage src={websiteImageUrl(section.image)} alt={section.description} loading="lazy" />
      </div>
    </section>
  ))
}
