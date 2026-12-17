const actions = [
  ['Contact our office', 'Write to us about membership, notices or working together.'],
  ['Become a member', 'See membership types, fees and how to apply.'],
  ['Register for the 12th National Conference', 'Register your interest for 19–20 February 2027 in Pokhara.'],
]

export function ContactSection() {
  return (
    <section className="contact-section" id="contact">
      <div className="container contact-grid">
        <div className="contact-copy"><p className="eyebrow gold">Contact us</p><h2>Have a question?</h2><p>We reply within 2 working days. Our office is open Sunday to Friday, 10:00–17:00.</p><a href="mailto:info@nasg.org.np">info@nasg.org.np</a></div>
        <div className="contact-actions">{actions.map(([title, body]) => <a className="contact-action" href="mailto:info@nasg.org.np" key={title}><span><strong>{title}</strong><small>{body}</small></span><img src="/assets/contact-chevron.svg" alt="" /></a>)}</div>
      </div>
    </section>
  )
}
