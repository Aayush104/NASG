import { useWebsiteContent, WebsiteImage } from '../website-content'
export function PresidentSection() {
  const edit = useWebsiteContent("home")
  if (!edit.show("president")) return null

  return (
    <section className="president-section" id="president">
      <div className="container president-grid">
        <WebsiteImage className="president-photo" src={edit.image("president.src-assets-president-png")} alt={edit.text("president.alt-prof-dr-sanjaya-paudyal")} />
        <div className="president-message">
          <p className="eyebrow">{edit.text("president.message-from-the-president")}</p>
          <div className="quote-block"><span className="quote-mark">“</span><blockquote>{edit.text("president.it-is-my-great-honor-and-privilege")}</blockquote></div>
          <div className="signature"><strong>{edit.text("president.prof-dr-sanjaya-paudyal")}</strong><span>{edit.text("president.president-nasg-2026-2028")}</span></div>
          <div className="message-footer">
            <div><strong>{edit.text("president.presidential-general-secretary-messages")}</strong><span>{edit.text("president.tenure-2026-2028")} <i /> {edit.text("president.nasg")}</span></div>
            <a className="button button-outline" href={edit.link("president.href-president-message")}>{edit.text("president.read-the-full-message")}</a>
          </div>
        </div>
      </div>
    </section>
  )
}
