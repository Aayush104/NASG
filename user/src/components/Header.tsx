import { useSite, mediaUrl, MediaImage } from "../website"
import { useState } from 'react'

export function Header({ currentPath = window.location.pathname }: { currentPath?: string }) {
  const site = useSite()
  const [open, setOpen] = useState(false)
  return (
    site.header.visible ? <><header className="header-shell">
      <div className="header-inner">
        <a className="header-logo" href={mediaUrl(site.header.fields.link) || undefined} aria-label="NASG home"><MediaImage src={site.header.fields.image} alt={site.header.fields.altText} /></a>
        <nav className={`desktop-nav ${open ? 'nav-open' : ''}`} aria-label="Main navigation">
          {site.header.fields.navigation.map(({ label, link: href }) => <a className={currentPath === href || (href !== '/' && currentPath.startsWith(href)) ? 'active' : ''} href={href} key={label}>{label}</a>)}
        </nav>
        <a className="button button-primary button-small header-cta" href={mediaUrl(site.header.fields.link2) || undefined}>{site.header.fields.linkLabel}</a>
        <button className={`menu-button ${open ? 'is-open' : ''}`} type="button" aria-label="Open navigation" aria-expanded={open} onClick={() => setOpen(!open)}><span /><span /><span /></button>
      </div>
    </header></> : null
  )
}
