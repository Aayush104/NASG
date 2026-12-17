import { useState } from 'react'

const navItems = [
  ['Home', '/'], ['About Us', '/about'], ['Committee', '/committee'], ['Members', '/members'],
  ['Conference', '/conference'], ['Notices', '/notices'], ['Gallery', '/gallery'], ['Contact', '/contact'],
]

export function Header({ currentPath = window.location.pathname }: { currentPath?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <header className="header-shell">
      <div className="header-inner">
        <a className="header-logo" href="/" aria-label="NASG home"><img src="/assets/logo.png" alt="NASG" /></a>
        <nav className={`desktop-nav ${open ? 'nav-open' : ''}`} aria-label="Main navigation">
          {navItems.map(([label, href]) => <a className={currentPath === href || (href !== '/' && currentPath.startsWith(href)) ? 'active' : ''} href={href} key={label}>{label}</a>)}
        </nav>
        <a className="button button-primary button-small header-cta" href="/members#apply">Apply for Membership</a>
        <button className={`menu-button ${open ? 'is-open' : ''}`} type="button" aria-label="Open navigation" aria-expanded={open} onClick={() => setOpen(!open)}><span /><span /><span /></button>
      </div>
    </header>
  )
}
