import { useWebsiteContent, WebsiteImage } from '../website-content'


export function ConferenceSection() {
  const edit = useWebsiteContent("home")
  const pastEvents = edit.data<string[][]>("conference.past-events")
  if (!edit.show("conference")) return null

  return (
    <section className="conference-section" id="conference">
      <div className="container conference-feature">
        <WebsiteImage className="conference-photo" src={edit.image("conference.src-assets-conference-png")} alt={edit.text("conference.alt-11th-national-conference-kathmandu")} />
        <div className="conference-details">
          <p className="eyebrow gold">{edit.text("conference.next-conference")}</p>
          <h2>{edit.text("conference.12th-national-conference")}</h2>
          <p className="conference-description">{edit.text("conference.two-days-of-talks-hands-on-training")}</p>
          <div className="conference-meta">
            <div><span>{edit.text("conference.dates")}</span><strong>{edit.text("conference.19-20-february-2027")}</strong><small>{edit.text("conference.text")}</small></div>
            <div><span>{edit.text("conference.place")}</span><strong>{edit.text("conference.pokhara-gandaki-province")}</strong></div>
            <div className="abstract-date"><span>{edit.text("conference.last-date-for-abstracts")}</span><strong>{edit.text("conference.30-november-2026")}</strong><small>{edit.text("conference.text-2")}</small></div>
          </div>
          <div className="conference-actions">
            <a className="button button-primary" href={edit.link("conference.href-contact")}><img src="/assets/ticket.svg" alt="" />{edit.text("conference.register-your-interest")}</a>
            <a className="inline-link light-link" href={edit.link("conference.href-conference")}>{edit.text("conference.conference-details")}<img src="/assets/arrow-light.svg" alt="" /></a>
          </div>
        </div>
      </div>
      <div className="container past-events">
        <div className="past-header">
          <div><h3>{edit.text("conference.past-events-2")}</h3><p>{edit.text("conference.look-back-at-our-earlier-conferences")}</p></div>
          <a className="inline-link light-link" href={edit.link("conference.href-conference-2")}>{edit.text("conference.see-all-past-events")}<img src="/assets/arrow-light.svg" alt="" /></a>
        </div>
        <div className="event-list">
          {pastEvents.map(([year, title]) => <div className="event-row" key={year}><strong>{year}</strong><b>{title}</b><a className="inline-link light-link" href={edit.link("conference.href-conference-3")}>{edit.text("conference.view-highlights")}<img src="/assets/arrow-light.svg" alt="" /></a></div>)}
        </div>
      </div>
    </section>
  )
}
