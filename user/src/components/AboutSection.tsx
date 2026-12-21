import { useSite, mediaUrl, MediaImage, SectionExtras } from "../website"

export function AboutSection() {
  const site = useSite()
  return (
    site.homeAbout.visible ? <><section className="about-section" id="about">
      <div className="container about-grid">
        <div className="about-copy">
          <div className="about-heading">
            <p className="eyebrow">{site.homeAbout.fields.eyebrow}</p>
            <h2>{site.homeAbout.fields.heading}</h2>
            <p>{site.homeAbout.fields.paragraph}</p>
          </div>
          <a className="button button-outline about-button" href={mediaUrl(site.homeAbout.fields.link) || undefined}>{site.homeAbout.fields.linkLabel}</a>
          <div className="facts-grid">
            {site.homeAbout.fields.facts.map(({ value, label, description: note }) => <div className="fact" key={label}><strong>{value}</strong><span>{label}</span><small>{note}</small></div>)}
          </div>
        </div>
        <div className="about-media">
          <MediaImage className="about-main-photo" src={site.homeAbout.fields.image} alt={site.homeAbout.fields.altText} />
          <div className="about-photo-pair"><MediaImage src={site.homeAbout.fields.image2} alt={site.homeAbout.fields.altText2} /><MediaImage src={site.homeAbout.fields.image3} alt={site.homeAbout.fields.altText3} /></div>
        </div>
      </div>
    </section><SectionExtras section={site.homeAbout} /></> : null
  )
}
