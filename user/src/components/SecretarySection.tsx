import { useWebsiteContent, WebsiteImage } from '../website-content'
export function SecretarySection() {
  const edit = useWebsiteContent("home")
  if (!edit.show("secretary")) return null

  return (
    <section className="president-section" id="secretary">
      <div className="container president-grid">
        <WebsiteImage className="president-photo" src={edit.image("secretary.src-figma-committee-04-png")} alt={edit.text("secretary.alt-prof-dr-tanka-prasad-bohara")} />
        <div className="president-message">
          <p className="eyebrow">{edit.text("secretary.message-from-the-general-secretary")}</p>
          <div className="quote-block"><span className="quote-mark">“</span><blockquote>{edit.text("secretary.it-is-both-an-honour-and-a")}</blockquote></div>
          <div className="signature"><strong>{edit.text("secretary.prof-dr-tanka-prasad-bohara")}</strong><span>{edit.text("secretary.general-secretary-nasg")}</span></div>
          <div className="message-footer">
            <div><strong>{edit.text("secretary.a-message-from-the-general-secretary")}</strong><span>{edit.text("secretary.tenure-2026-2028")} <i /> {edit.text("secretary.nasg")}</span></div>
            <a className="button button-outline" href={edit.link("secretary.href-president-message-secretary")}>{edit.text("secretary.read-the-full-message")}</a>
          </div>
        </div>
      </div>
    </section>
  )
}
