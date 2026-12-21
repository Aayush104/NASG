import { useWebsiteContent, WebsiteImage } from '../website-content'


export function AboutSection() {
  const edit = useWebsiteContent("home")
  const facts = edit.data<string[][]>("about.facts")
  if (!edit.show("about")) return null

  return (
    <section className="about-section" id="about">
      <div className="container about-grid">
        <div className="about-copy">
          <div className="about-heading">
            <p className="eyebrow">{edit.text("about.about-us")}</p>
            <h2>{edit.text("about.run-by-our-members-for-our-profession")}</h2>
            <p>{edit.text("about.nasg-is-a-non-profit-group-of")}</p>
          </div>
          <a className="button button-outline about-button" href={edit.link("about.href-contact")}>{edit.text("about.learn-more-about-us")}</a>
          <div className="facts-grid">
            {facts.map(([value, label, note]) => <div className="fact" key={label}><strong>{value}</strong><span>{label}</span><small>{note}</small></div>)}
          </div>
        </div>
        <div className="about-media">
          <WebsiteImage className="about-main-photo" src={edit.image("about.src-assets-intro-main-png")} alt={edit.text("about.alt-members-at-a-technical-session")} />
          <div className="about-photo-pair"><WebsiteImage src={edit.image("about.src-assets-intro-panel-png")} alt={edit.text("about.alt-panel-discussion")} /><WebsiteImage src={edit.image("about.src-assets-intro-workshop-png")} alt={edit.text("about.alt-professional-development-workshop")} /></div>
        </div>
      </div>
    </section>
  )
}
