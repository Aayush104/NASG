import { useWebsiteContent } from '../website-content'


export function NoticesSection() {
  const edit = useWebsiteContent("home")
  const notices = edit.data<{date:string;status:string;title:string;body:string;open:boolean}[]>("notices.notices")
  if (!edit.show("notices")) return null

  return (
    <section className="notices-section" id="notices">
      <div className="container">
        <div className="section-header"><div><h2>{edit.text("notices.latest-notices")}</h2><p>{edit.text("notices.news-and-updates-from-the-nasg-office")}</p></div><a className="inline-link blue-link" href={edit.link("notices.href-notices")}>{edit.text("notices.see-all-notices")}<img src="/assets/notice-chevron.svg" alt="" /></a></div>
        <article className="featured-notice">
          <div className="featured-meta"><div><b>{edit.text("notices.important")}</b><span>{edit.text("notices.14-september-2026")}</span></div><div><span>{edit.text("notices.last-date")}</span><strong>{edit.text("notices.30-november-2026")}</strong></div></div>
          <div className="featured-main"><div><h3>{edit.text("notices.call-for-abstracts-12th-national-conference")}</h3><p>{edit.text("notices.members-can-send-their-research-audits-and")}</p></div><div className="featured-bottom"><span><img src="/assets/notice-clock.svg" alt="" />{edit.text("notices.last-date-30-nov-2026")}</span><a className="inline-link blue-link" href={edit.link("notices.href-notices-2")}>{edit.text("notices.read-the-notice")}<img src="/assets/notice-chevron-accent.svg" alt="" /></a></div></div>
        </article>
        <div className="notice-grid">
          {notices.map((notice) => <article className="notice-card" key={notice.title}><div className="notice-card-meta"><span>{notice.date}</span><span className={notice.open ? 'status open' : 'status closed'}><img src={notice.open ? '/assets/dot-open.svg' : '/assets/dot-closed.svg'} alt="" />{notice.status}</span></div><h3>{notice.title}</h3><p>{notice.body}</p></article>)}
        </div>
      </div>
    </section>
  )
}
