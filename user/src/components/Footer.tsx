import { useSite, mediaUrl, MediaImage } from "../website"

export function Footer() {
  const site = useSite()
  return (
    site.footer.visible ? <><footer className="footer">
      <div className="container footer-columns">
        <div className="footer-about">
          <div className="footer-brand"><MediaImage src={site.footer.fields.image} alt={site.footer.fields.altText} /><div><strong>{site.footer.fields.emphasis}</strong></div></div>
          <p>{site.footer.fields.paragraph}</p>
          <div className="social-links"><a href={mediaUrl(site.footer.fields.link) || undefined} aria-label="Facebook"><img src="/assets/facebook.svg" alt="" /></a><a href={mediaUrl(site.footer.fields.link2) || undefined} aria-label="YouTube"><img src="/assets/youtube.svg" alt="" /></a></div>
        </div>
        <FooterLinks title={site.footer.fields.title} links={site.footer.fields.exploreLinks} />
        <FooterLinks title={site.footer.fields.title2} links={site.footer.fields.updateLinks} />
        <div className="footer-office"><strong>{site.footer.fields.emphasis2}</strong><p><img src="/assets/map-pin.svg" alt="" /><span>{site.footer.fields.text}<br/>{site.footer.fields.text2}</span></p><p><img src="/assets/phone.svg" alt="" /><span>{site.footer.fields.text3}</span></p><p><img src="/assets/mail.svg" alt="" /><span>{site.footer.fields.text4}</span></p></div>
      </div>
      <div className="container footer-bottom"><span>{site.footer.fields.text5}</span><span>{site.footer.fields.text6}</span></div>
    </footer></> : null
  )
}

function FooterLinks({ title, links }: { title: string; links: { label: string; link: string }[] }) {
  return <div className="footer-links"><strong>{title}</strong>{links.map(({ label, link: href }) => <a href={href} key={label}>{label}</a>)}</div>
}
