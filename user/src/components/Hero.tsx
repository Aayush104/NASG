import { useSite, mediaUrl, MediaImage, SectionExtras } from "../website"
export function Hero() {
  const site = useSite()
  return (
    site.homeHero.visible ? <><section className="hero-section" id="home">
      <div className="container hero-grid">
        <div className="hero-copy">
          <div>
            <p className="eyebrow hero-eyebrow">{site.homeHero.fields.eyebrow}</p>
            <h1>{site.homeHero.fields.title}</h1>
            <p className="hero-lead">{site.homeHero.fields.paragraph}</p>
          </div>
          <div className="button-row">
            <a className="button button-primary" href={mediaUrl(site.homeHero.fields.link) || undefined}>{site.homeHero.fields.linkLabel}</a>
            <a className="button button-outline" href={mediaUrl(site.homeHero.fields.link2) || undefined}>{site.homeHero.fields.linkLabel2}</a>
          </div>
        </div>
        <div className="hero-media">
          <MediaImage className="hero-image" src={site.homeHero.fields.image} alt={site.homeHero.fields.altText} />
        </div>
      </div>
    </section><SectionExtras section={site.homeHero} /></> : null
  )
}
