import { useWebsiteContent, WebsiteImage } from '../website-content'
export function Hero() {
  const edit = useWebsiteContent("home")
  if (!edit.show("hero")) return null

  return (
    <section className="hero-section" id="home">
      <div className="container hero-grid">
        <div className="hero-copy">
          <div>
            <p className="eyebrow hero-eyebrow">{edit.text("hero.nepalese-association-of-surgical-gastroenterology")}</p>
            <h1>{edit.text("hero.together-for-better-gi-surgery-in-nepal")}</h1>
            <p className="hero-lead">{edit.text("hero.nasg-is-the-national-association-of-surgical")}</p>
          </div>
          <div className="button-row">
            <a className="button button-primary" href={edit.link("hero.href-members-apply")}>{edit.text("hero.become-a-member")}</a>
            <a className="button button-outline" href={edit.link("hero.href-conference")}>{edit.text("hero.register-for-the-conference")}</a>
          </div>
        </div>
        <div className="hero-media">
          <WebsiteImage className="hero-image" src={edit.image("hero.src-assets-hero-conference-png")} alt={edit.text("hero.alt-clinicians-attending-a-national-conference")} />
        </div>
      </div>
    </section>
  )
}
