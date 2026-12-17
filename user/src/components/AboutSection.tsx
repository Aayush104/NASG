const facts = [
  ['13+', 'Years serving Nepal', 'Since 2013, registered in Kathmandu'], ['312', 'Members', 'From all 7 provinces'],
  ['11', 'National conferences', 'Next one in February 2027'], ['7', 'Province chapters', 'One lead in each province'],
]

export function AboutSection() {
  return (
    <section className="about-section" id="about">
      <div className="container about-grid">
        <div className="about-copy">
          <div className="about-heading">
            <p className="eyebrow">About us</p>
            <h2>Run by our members, for our profession</h2>
            <p>NASG is a non-profit group of surgeons who work in stomach and bowel (GI) surgery in Nepal. We started in 2013 and are registered in Kathmandu. We support GI surgeons, give them a place to share what they know, and help improve surgical care through teaching and research.</p>
          </div>
          <a className="button button-outline about-button" href="#contact">Learn more about us</a>
          <div className="facts-grid">
            {facts.map(([value, label, note]) => <div className="fact" key={label}><strong>{value}</strong><span>{label}</span><small>{note}</small></div>)}
          </div>
        </div>
        <div className="about-media">
          <img className="about-main-photo" src="/assets/intro-main.png" alt="Members at a technical session" />
          <div className="about-photo-pair"><img src="/assets/intro-panel.png" alt="Panel discussion" /><img src="/assets/intro-workshop.png" alt="Professional development workshop" /></div>
        </div>
      </div>
    </section>
  )
}
