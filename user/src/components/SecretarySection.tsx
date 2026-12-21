import { useSite, mediaUrl, MediaImage, SectionExtras } from "../website"
export function SecretarySection() {
  const site = useSite()
  return (
    site.homeSecretary.visible ? <><section className="president-section" id="secretary">
      <div className="container president-grid">
        <MediaImage className="president-photo" src={site.homeSecretary.fields.image} alt={site.homeSecretary.fields.altText} />
        <div className="president-message">
          <p className="eyebrow">{site.homeSecretary.fields.eyebrow}</p>
          <div className="quote-block"><span className="quote-mark">“</span><blockquote>{site.homeSecretary.fields.quote}</blockquote></div>
          <div className="signature"><strong>{site.homeSecretary.fields.emphasis}</strong><span>{site.homeSecretary.fields.text}</span></div>
          <div className="message-footer">
            <div><strong>{site.homeSecretary.fields.emphasis2}</strong><span>{site.homeSecretary.fields.text2}{' '}<i />{' '}{site.homeSecretary.fields.text3}</span></div>
            <a className="button button-outline" href={mediaUrl(site.homeSecretary.fields.link) || undefined}>{site.homeSecretary.fields.linkLabel}</a>
          </div>
        </div>
      </div>
    </section><SectionExtras section={site.homeSecretary} /></> : null
  )
}
