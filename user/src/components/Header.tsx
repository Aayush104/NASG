import { useWebsiteContent, WebsiteImage, websiteLink } from '../website-content'
import { useState } from 'react'

export function Header({ currentPath = window.location.pathname }: { currentPath?: string }) {
  const edit = useWebsiteContent("shared")
  const navItems = edit.data<string[][]>("header.nav-items")

  const [open, setOpen] = useState(false)
  if (!edit.show('header')) return null
  return (
    <header className="header-shell">
      <div className="header-inner">
        <a className="header-logo" href={edit.link("header.href-")} aria-label={edit.text("header.aria-label-nasg-home")}><WebsiteImage src={edit.image("header.src-assets-logo-png")} alt={edit.text("header.alt-nasg")} /></a>
        <nav className={`desktop-nav ${open ? 'nav-open' : ''}`} aria-label={edit.text("header.aria-label-main-navigation")}>
          {navItems.filter(([label, href]) => label && websiteLink(href)).map(([label, href]) => (
            <a className={currentPath === href || (href !== '/' && currentPath.startsWith(href)) ? 'active' : ''}
              href={websiteLink(href)} key={href + label}>{label}</a>
          ))}
        </nav>
        <a className="button button-primary button-small header-cta" href={edit.link("header.href-members-apply")}>{edit.text("header.apply-for-membership")}</a>
        <button className={`menu-button ${open ? 'is-open' : ''}`} type="button" aria-label={edit.text("header.aria-label-open-navigation")} aria-expanded={open} onClick={() => setOpen(!open)}><span /><span /><span /></button>
      </div>
    </header>
  )
}
