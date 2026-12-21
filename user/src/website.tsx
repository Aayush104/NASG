import { createContext, useContext, useEffect, useState } from 'react'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import type defaults from '../../backend/src/website/defaults.json'

type Supplement = { heading: string; body: string; image: string; altText: string; linkLabel: string; link: string }
type SectionContent = {
  visible: boolean
  fields: unknown
  supplements?: Supplement[]
}
type Site = { [Key in keyof typeof defaults]: SectionContent & { fields: (typeof defaults)[Key]['fields'] } }

const apiBase = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')
const SiteContext = createContext<Site | null>(null)

export function useSite() {
  const site = useContext(SiteContext)
  if (!site) throw new Error('Website content is unavailable.')
  return site
}

export function noticePath(slug: string) {
  return '/notices/' + encodeURIComponent(slug)
}

export function mediaUrl(value: string) {
  if (value.startsWith('/uploads/')) return new URL(value, new URL(apiBase, window.location.origin)).href
  return value
}

export function MediaImage({ src, ...props }: ComponentPropsWithoutRef<'img'>) {
  return src ? <img src={mediaUrl(src)} {...props} /> : null
}

export function SectionExtras({ section }: { section: SectionContent }) {
  if (!section.supplements?.length) return null
  return <div className="container cms-supplements">
    {section.supplements.map((block, index) => (
      <section key={index} className="cms-supplement">
        <MediaImage src={block.image} alt={block.altText} loading="lazy" />
        <div>
          {block.heading && <h2>{block.heading}</h2>}
          {block.body && <p className="cms-text">{block.body}</p>}
          {block.link && block.linkLabel && <a className="button button-outline" href={mediaUrl(block.link)}>{block.linkLabel}</a>}
        </div>
      </section>
    ))}
  </div>
}

async function request(path = '', init?: RequestInit) {
  const response = await fetch(apiBase + '/website' + path, { cache: 'no-store', ...init })
  if (!response.ok) throw new Error('Website request failed.')
  return response.json()
}

export function sendEnquiry(data: Record<string, FormDataEntryValue>) {
  return request('/enquiries', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  })
}

export function WebsiteProvider({ children }: { children: ReactNode }) {
  const [site, setSite] = useState<Site | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort('timeout'), 15000)
    request('', { signal: controller.signal }).then(({ data }) => {
      if (!data?.header?.fields) throw new Error('Website content was missing.')
      if (controller.signal.aborted) return
      document.title = data.header.fields.browserTitle || 'NASG'
      const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
      if (favicon && data.header.fields.image) {
        favicon.removeAttribute('type')
        favicon.href = mediaUrl(data.header.fields.image)
      }
      setSite(data)
    }).catch(() => {
      if (controller.signal.reason !== 'unmounted') setFailed(true)
    }).finally(() => window.clearTimeout(timeout))
    return () => {
      window.clearTimeout(timeout)
      controller.abort('unmounted')
    }
  }, [attempt])

  if (failed) return <main className="container cms-site-status">
    <h1>The website is temporarily unavailable.</h1>
    <button className="button button-primary" type="button" onClick={() => { setFailed(false); setAttempt(value => value + 1) }}>Try again</button>
  </main>
  if (!site) return <main className="container cms-site-status" role="status">Loading website…</main>
  return <SiteContext.Provider value={site}>{children}</SiteContext.Provider>
}
