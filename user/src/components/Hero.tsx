export function Hero() {
  return (
    <section className="hero-section" id="home">
      <div className="container hero-grid">
        <div className="hero-copy">
          <div>
            <p className="eyebrow hero-eyebrow">Nepalese Association of Surgical Gastroenterology</p>
            <h1>Together for better GI surgery in Nepal</h1>
            <p className="hero-lead">NASG is the national association of surgical gastroenterologists in Nepal. We bring surgeons, researchers and teachers together to share knowledge, train and improve patient care.</p>
          </div>
          <div className="button-row">
            <a className="button button-primary" href="/members#apply">Become a member</a>
            <a className="button button-outline" href="/conference">Register for the conference</a>
          </div>
        </div>
        <div className="hero-media">
          <img className="hero-image" src="/assets/hero-conference.png" alt="Clinicians attending a national conference" />
          <div className="conference-float-card">
            <span className="card-kicker">Upcoming</span>
            <h2>12th National Conference</h2>
            <div className="conference-card-bottom">
              <span>15–17 November 2026</span>
              <a href="/conference">View conference details <img src="/assets/chevron-blue.svg" alt="" /></a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
