import { useSite, mediaUrl, MediaImage, SectionExtras } from "../website"

export function ConferenceSection() {
  const site = useSite()
  return (
    site.homeConference.visible ? <><section className="conference-section" id="conference">
      <div className="container conference-feature">
        <MediaImage className="conference-photo" src={site.homeConference.fields.image} alt={site.homeConference.fields.altText} />
        <div className="conference-details">
          <p className="eyebrow gold">{site.homeConference.fields.eyebrow}</p>
          <h2>{site.homeConference.fields.heading}</h2>
          <p className="conference-description">{site.homeConference.fields.paragraph}</p>
          <div className="conference-meta">
            <div><span>{site.homeConference.fields.text}</span><strong>{site.homeConference.fields.emphasis}</strong><small>{site.homeConference.fields.caption}</small></div>
            <div><span>{site.homeConference.fields.text2}</span><strong>{site.homeConference.fields.emphasis2}</strong></div>
            {site.homeConference.fields.text3 && <div className="abstract-date"><span>{site.homeConference.fields.text3}</span><strong>{site.homeConference.fields.emphasis3}</strong><small>{site.homeConference.fields.caption2}</small></div>}
          </div>
          <div className="conference-actions">
            <a className="button button-primary" href={mediaUrl(site.homeConference.fields.link) || undefined}><img src="/assets/ticket.svg" alt="" />{site.homeConference.fields.linkLabel}</a>
            <a className="inline-link light-link" href={mediaUrl(site.homeConference.fields.link2) || undefined}>{site.homeConference.fields.linkLabel2}<img src="/assets/arrow-light.svg" alt="" /></a>
          </div>
        </div>
      </div>
      <div className="container past-events">
        <div className="past-header">
          <div><h3>{site.homeConference.fields.heading2}</h3><p>{site.homeConference.fields.paragraph2}</p></div>
          <a className="inline-link light-link" href={mediaUrl(site.homeConference.fields.link3) || undefined}>{site.homeConference.fields.linkLabel3}<img src="/assets/arrow-light.svg" alt="" /></a>
        </div>
        <div className="event-list">
          {site.homeConference.fields.pastEvents.map(({year, title, link}) => <div className="event-row" key={year}><strong>{year}</strong><b>{title}</b><a className="inline-link light-link" href={link}>{site.homeConference.fields.linkLabel4}<img src="/assets/arrow-light.svg" alt="" /></a></div>)}
        </div>
      </div>
    </section><SectionExtras section={site.homeConference} /></> : null
  )
}
