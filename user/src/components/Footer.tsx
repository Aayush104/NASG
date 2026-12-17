const explore = [['Home','/'], ['About Us','/about'], ['Committee','/committee'], ["President's Message",'/president-message'], ['Members','/members']]
const updates = [['Notices','/notices'], ['Gallery','/gallery'], ['Conference','/conference'], ['Contact','/contact']]

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-columns">
        <div className="footer-about">
          <div className="footer-brand"><img src="/assets/logo.png" alt="NASG" /><div><strong>NASG</strong></div></div>
          <p>Nepalese Association of Surgical Gastroenterology (NASG)</p>
          <div className="social-links"><a href="#" aria-label="Facebook"><img src="/assets/facebook.svg" alt="" /></a><a href="#" aria-label="YouTube"><img src="/assets/youtube.svg" alt="" /></a></div>
        </div>
        <FooterLinks title="Explore" links={explore} />
        <FooterLinks title="Updates" links={updates} />
        <div className="footer-office"><strong>Contact Us</strong><p><img src="/assets/map-pin.svg" alt="" /><span>Apollo Information Center,<br/>Kathmandu, Nepal</span></p><p><img src="/assets/phone.svg" alt="" /><span>+977 1 [000 0000]</span></p><p><img src="/assets/mail.svg" alt="" /><span>info@nasg.org.np</span></p></div>
      </div>
      <div className="container footer-bottom"><span>© 2026 NASG. All rights reserved.</span><span>Content is managed by the NASG secretariat</span></div>
    </footer>
  )
}

function FooterLinks({ title, links }: { title: string; links: string[][] }) {
  return <div className="footer-links"><strong>{title}</strong>{links.map(([label,href]) => <a href={href} key={label}>{label}</a>)}</div>
}
