import { useWebsiteContent, WebsiteImage, websiteLink } from '../website-content'

export function Footer() {
  const edit = useWebsiteContent("shared")
  const explore = edit.data<string[][]>("footer.explore")
  const updates = edit.data<string[][]>("footer.updates")
  if (!edit.show('footer')) return null

  return (
    <footer className="footer">
      <div className="container footer-columns">
        <div className="footer-about">
          <div className="footer-brand"><WebsiteImage src={edit.image("footer.src-assets-logo-png")} alt={edit.text("footer.alt-nasg")} /><div><strong>{edit.text("footer.nasg")}</strong></div></div>
          <p>{edit.text("footer.nepalese-association-of-surgical-gastroenterology-nasg")}</p>
          <div className="social-links"><a href={edit.link("footer.href-")} aria-label={edit.text("footer.aria-label-facebook")}><img src="/assets/facebook.svg" alt="" /></a><a href={edit.link("footer.href--2")} aria-label={edit.text("footer.aria-label-youtube")}><img src="/assets/youtube.svg" alt="" /></a></div>
        </div>
        <FooterLinks title={edit.text("footer.title-explore")} links={explore} />
        <FooterLinks title={edit.text("footer.title-updates")} links={updates} />
        <div className="footer-office"><strong>{edit.text("footer.contact-us")}</strong><p><img src="/assets/map-pin.svg" alt="" /><span>{edit.text("footer.apollo-information-center")}<br/>{edit.text("footer.kathmandu-nepal")}</span></p><p><img src="/assets/phone.svg" alt="" /><span>{edit.text("footer.977-1-000-0000")}</span></p><p><img src="/assets/mail.svg" alt="" /><span>{edit.text("footer.info-nasg-org-np")}</span></p></div>
      </div>
      <div className="container footer-bottom"><span>{edit.text("footer.2026-nasg-all-rights-reserved")}</span><span>{edit.text("footer.content-is-managed-by-the-nasg-secretariat")}</span></div>
    </footer>
  )
}

function FooterLinks({ title, links }: { title: string; links: string[][] }) {
  return <div className="footer-links"><strong>{title}</strong>{links.filter(([label, href]) => label && websiteLink(href)).map(([label,href]) => <a href={websiteLink(href)} key={href + label}>{label}</a>)}</div>
}
