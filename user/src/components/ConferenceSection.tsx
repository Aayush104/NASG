const pastEvents = [
  ['2026', '4th International Conference'], ['2020', '3rd International Conference'], ['2017', '1st International Conference'],
]

export function ConferenceSection() {
  return (
    <section className="conference-section" id="conference">
      <div className="container conference-feature">
        <img className="conference-photo" src="/assets/conference.png" alt="11th National Conference, Kathmandu" />
        <div className="conference-details">
          <p className="eyebrow gold">Next conference</p>
          <h2>12th National Conference</h2>
          <p className="conference-description">Two days of talks, hands-on training and meeting other surgeons from across Nepal.</p>
          <div className="conference-meta">
            <div><span>Dates</span><strong>19–20 February 2027</strong><small>७-८ फाल्गुण २०८३</small></div>
            <div><span>Place</span><strong>Pokhara, Gandaki Province</strong></div>
            <div className="abstract-date"><span>Last date for abstracts</span><strong>30 November 2026</strong><small>१४ मंसिर २०८३</small></div>
          </div>
          <div className="conference-actions">
            <a className="button button-primary" href="#contact"><img src="/assets/ticket.svg" alt="" />Register your interest</a>
            <a className="inline-link light-link" href="#conference">Conference details<img src="/assets/arrow-light.svg" alt="" /></a>
          </div>
        </div>
      </div>
      <div className="container past-events">
        <div className="past-header">
          <div><h3>Past events</h3><p>Look back at our earlier conferences.</p></div>
          <a className="inline-link light-link" href="#conference">See all past events<img src="/assets/arrow-light.svg" alt="" /></a>
        </div>
        <div className="event-list">
          {pastEvents.map(([year, title]) => <div className="event-row" key={year}><strong>{year}</strong><b>{title}</b><a className="inline-link light-link" href="#conference">View highlights<img src="/assets/arrow-light.svg" alt="" /></a></div>)}
        </div>
      </div>
    </section>
  )
}
