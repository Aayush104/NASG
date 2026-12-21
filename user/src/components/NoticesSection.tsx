import { useSite, mediaUrl, SectionExtras, noticePath } from "../website"
export function NoticesSection() {
  const site = useSite()
  const notices = site.noticesList.visible ? site.noticesList.fields.entries.filter(notice => notice.showOnHome) : []
  const featured = notices.filter(notice => notice.featured)
  return (
    site.homeNotices.visible ? <><section className="notices-section" id="notices">
      <div className="container">
        <div className="section-header"><div><h2>{site.homeNotices.fields.heading}</h2><p>{site.homeNotices.fields.paragraph}</p></div><a className="inline-link blue-link" href={mediaUrl(site.homeNotices.fields.link) || undefined}>{site.homeNotices.fields.linkLabel}<img src="/assets/notice-chevron.svg" alt="" /></a></div>
        {featured.map(notice => <article className="featured-notice" key={notice.slug}>
          <div className="featured-meta"><div><b>{notice.status}</b><span>{notice.date}</span></div>{notice.deadline && <div><span>{site.homeNotices.fields.text}</span><strong>{notice.deadline}</strong></div>}</div>
          <div className="featured-main"><div><h3>{notice.title}</h3><p>{notice.summary}</p></div><div className="featured-bottom"><a className="inline-link blue-link" href={noticePath(notice.slug)}>{site.homeNotices.fields.linkLabel2}<img src="/assets/notice-chevron-accent.svg" alt="" /></a></div></div>
        </article>)}
        <div className="notice-grid">
          {notices.filter(notice => !notice.featured).map(notice => <article className="notice-card" key={notice.slug}><div className="notice-card-meta"><span>{notice.date}</span><span className="status">{notice.status}</span></div><h3><a href={noticePath(notice.slug)}>{notice.title}</a></h3><p>{notice.summary}</p></article>)}
        </div>
      </div>
    </section><SectionExtras section={site.homeNotices} /></> : null
  )
}
