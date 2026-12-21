import { useWebsiteContent } from '../website-content'


export function ContactSection() {
  const edit = useWebsiteContent("home")
  const actions = edit.data<string[][]>("contact.actions")
  if (!edit.show("contact")) return null

  return (
    <section className="contact-section" id="contact">
      <div className="container contact-grid">
        <div className="contact-copy"><p className="eyebrow gold">{edit.text("contact.contact-us")}</p><h2>{edit.text("contact.have-a-question")}</h2><p>{edit.text("contact.we-reply-within-2-working-days-our")}</p><a href={edit.link("contact.href-mailto-info-nasg-org-np")}>{edit.text("contact.info-nasg-org-np")}</a></div>
        <div className="contact-actions">{actions.map(([title, body]) => <a className="contact-action" href={edit.link("contact.href-mailto-info-nasg-org-np-2")} key={title}><span><strong>{title}</strong><small>{body}</small></span><img src="/assets/contact-chevron.svg" alt="" /></a>)}</div>
      </div>
    </section>
  )
}
