import { useSite, mediaUrl, SectionExtras } from "../website"

export function ContactSection() {
  const site = useSite()
  return (
    site.homeContact.visible ? <><section className="contact-section" id="contact">
      <div className="container contact-grid">
        <div className="contact-copy"><p className="eyebrow gold">{site.homeContact.fields.eyebrow}</p><h2>{site.homeContact.fields.heading}</h2><p>{site.homeContact.fields.paragraph}</p><a href={mediaUrl(site.homeContact.fields.link) || undefined}>{site.homeContact.fields.linkLabel}</a></div>
        <div className="contact-actions">{site.homeContact.fields.actions.map(({ title, description: body, link }) => <a className="contact-action" href={link} key={title}><span><strong>{title}</strong><small>{body}</small></span><img src="/assets/contact-chevron.svg" alt="" /></a>)}</div>
      </div>
    </section><SectionExtras section={site.homeContact} /></> : null
  )
}
