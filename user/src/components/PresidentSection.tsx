export function PresidentSection() {
  return (
    <section className="president-section" id="president">
      <div className="container president-grid">
        <img className="president-photo" src="/assets/president.png" alt="Prof. Dr. Sanjaya Paudyal" />
        <div className="president-message">
          <p className="eyebrow">Message from the President</p>
          <div className="quote-block"><span className="quote-mark">“</span><blockquote>It is my great honor and privilege to serve as the fifth President of the Nepalese Association of Surgical Gastroenterology (NASG) for the tenure of 2026-2028. NASG is our common platform—let us work together, learn together, and grow together for the advancement of our profession and the benefit of our patients.</blockquote></div>
          <div className="signature"><strong>Prof. Dr. Sanjaya Paudyal</strong><span>President, NASG (2026–2028)</span></div>
          <div className="message-footer">
            <div><strong>Presidential &amp; General Secretary Messages</strong><span>Tenure 2026–2028 <i /> NASG</span></div>
            <a className="button button-outline" href="/president-message">Read the full message</a>
          </div>
        </div>
      </div>
    </section>
  )
}
