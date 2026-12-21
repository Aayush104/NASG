import { useSite, mediaUrl, MediaImage, SectionExtras } from "../website"
export function PresidentSection() {
  const site = useSite()
  return (
    site.homePresident.visible ? <><section className="president-section" id="president">
      <div className="container president-grid">
        <MediaImage className="president-photo" src={site.homePresident.fields.image} alt={site.homePresident.fields.altText} />
        <div className="president-message">
          <p className="eyebrow">{site.homePresident.fields.eyebrow}</p>
          <div className="quote-block"><span className="quote-mark">“</span><blockquote>{site.homePresident.fields.quote}</blockquote></div>
          <div className="signature"><strong>{site.homePresident.fields.emphasis}</strong><span>{site.homePresident.fields.text}</span></div>
          <div className="message-footer">
            <div><strong>{site.homePresident.fields.emphasis2}</strong><span>{site.homePresident.fields.text2}{' '}<i />{' '}{site.homePresident.fields.text3}</span></div>
            <a className="button button-outline" href={mediaUrl(site.homePresident.fields.link) || undefined}>{site.homePresident.fields.linkLabel}</a>
          </div>
        </div>
      </div>
    </section><SectionExtras section={site.homePresident} /></> : null
  )
}
