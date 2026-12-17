const notices = [
  { date: '04 Sep 2026', status: 'Open', title: 'Early registration for the conference is now open', body: 'Delegates, trainees and invited guests can now register.', open: true },
  { date: '27 Aug 2026', status: 'Open', title: 'Regional training programme (CME)', body: 'A short learning programme for doctors working across the provinces.', open: true },
  { date: '12 Aug 2026', status: 'Closed', title: 'New guide on safe surgical practice', body: 'The new practice note shares updated advice on patient safety.', open: false },
]

export function NoticesSection() {
  return (
    <section className="notices-section" id="notices">
      <div className="container">
        <div className="section-header"><div><h2>Latest notices</h2><p>News and updates from the NASG office.</p></div><a className="inline-link blue-link" href="#notices">See all notices<img src="/assets/notice-chevron.svg" alt="" /></a></div>
        <article className="featured-notice">
          <div className="featured-meta"><div><b>Important</b><span>14 September 2026</span></div><div><span>Last date</span><strong>30 November 2026</strong></div></div>
          <div className="featured-main"><div><h3>Call for abstracts: 12th National Conference</h3><p>Members can send their research, audits and case reports to present at the conference.</p></div><div className="featured-bottom"><span><img src="/assets/notice-clock.svg" alt="" />Last date: 30 Nov 2026</span><a className="inline-link blue-link" href="#notices">Read the notice<img src="/assets/notice-chevron-accent.svg" alt="" /></a></div></div>
        </article>
        <div className="notice-grid">
          {notices.map((notice) => <article className="notice-card" key={notice.title}><div className="notice-card-meta"><span>{notice.date}</span><span className={notice.open ? 'status open' : 'status closed'}><img src={notice.open ? '/assets/dot-open.svg' : '/assets/dot-closed.svg'} alt="" />{notice.status}</span></div><h3>{notice.title}</h3><p>{notice.body}</p></article>)}
        </div>
      </div>
    </section>
  )
}
