import { useSite, mediaUrl, MediaImage, SectionExtras, noticePath, sendEnquiry } from "./website"
import { motion, AnimatePresence } from 'framer-motion'
import type { FormEvent, ReactNode, TouchEvent } from 'react'
import { useState, useEffect, useCallback, useRef } from 'react'
import { Header } from './components/Header'
import { Footer } from './components/Footer'

const fade = { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: .14 }, transition: { duration: .5, ease: 'easeOut' as const } }

function Page({ children }: { children: ReactNode }) {
  return <div className="site-shell"><Header /><motion.main initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.3}}>{children}</motion.main><Footer /></div>
}

function PageHero({ eyebrow, title, description, className = '' }: { eyebrow: string; title: string; description: string; className?: string }) {
  return <section className={`page-hero ${className}`}><div className="container"><p>{eyebrow}</p><h1>{title}</h1><span>{description}</span></div></section>
}

export function PresidentMessagePage() {
  const site = useSite()
  return <Page>{site.leadershipIntro.visible && <><PageHero eyebrow={site.leadershipIntro.fields.eyebrow} title={site.leadershipIntro.fields.title} description={site.leadershipIntro.fields.description} /><SectionExtras section={site.leadershipIntro} /></>}
    {site.leadershipPresident.visible && <><motion.section className="president-detail container" {...fade}><MediaImage src={site.leadershipPresident.fields.image} alt={site.leadershipPresident.fields.altText}/><div><p className="page-kicker">{site.leadershipPresident.fields.eyebrow}</p><blockquote>{site.leadershipPresident.fields.quote}</blockquote><div className="history-copy">{site.leadershipPresident.fields.paragraphs.map(({text}, index) => <p key={index}>{text}</p>)}</div><strong>{site.leadershipPresident.fields.emphasis}</strong><span>{site.leadershipPresident.fields.text}</span></div></motion.section><SectionExtras section={site.leadershipPresident} /></>}
    {site.leadershipSecretary.visible && <><section className="soft-block" id="secretary"><motion.section className="president-detail container" {...fade}><MediaImage src={site.leadershipSecretary.fields.image} alt={site.leadershipSecretary.fields.altText}/><div><p className="page-kicker">{site.leadershipSecretary.fields.eyebrow}</p><blockquote>{site.leadershipSecretary.fields.quote}</blockquote><div className="history-copy">{site.leadershipSecretary.fields.paragraphs.map(({text}, index) => <p key={index}>{text}</p>)}</div><strong>{site.leadershipSecretary.fields.emphasis}</strong><span>{site.leadershipSecretary.fields.text}</span></div></motion.section></section><SectionExtras section={site.leadershipSecretary} /></>}
  </Page>
}

export function AboutPage() {
  const site = useSite()

  return <Page>{site.aboutIntro.visible && <><PageHero className="about-hero" eyebrow={site.aboutIntro.fields.eyebrow} title={site.aboutIntro.fields.title} description={site.aboutIntro.fields.description}/><SectionExtras section={site.aboutIntro} /></>}
    {site.aboutWho.visible && <><motion.section className="about-detail split container" {...fade}><div><p className="page-kicker">{site.aboutWho.fields.eyebrow}</p><h2>{site.aboutWho.fields.heading}</h2><p>{site.aboutWho.fields.paragraph}</p></div><MediaImage src={site.aboutWho.fields.image} alt={site.aboutWho.fields.altText}/></motion.section><SectionExtras section={site.aboutWho} /></>}
    {site.aboutPurpose.visible && <><section className="soft-block"><motion.div className="container" {...fade}><p className="page-kicker">{site.aboutPurpose.fields.eyebrow}</p><h2>{site.aboutPurpose.fields.heading}</h2><p>{site.aboutPurpose.fields.paragraph}</p><div className="value-grid">{site.aboutPurpose.fields.values.map(v=><article key={v.title}><i>{v.symbol}</i><h3>{v.title}</h3><p>{v.description}</p></article>)}</div></motion.div></section><SectionExtras section={site.aboutPurpose} /></>}
    {site.aboutHistory.visible && <><motion.section className="founded split container" {...fade}><MediaImage src={site.aboutHistory.fields.image} alt={site.aboutHistory.fields.altText}/><div><p className="page-kicker ruled-label">{site.aboutHistory.fields.eyebrow}</p><h2>{site.aboutHistory.fields.heading}</h2><div className="history-copy">{site.aboutHistory.fields.paragraphs.map(({text}, index) => <p key={index}>{text}</p>)}</div><div className="stats"><b>{site.aboutHistory.fields.emphasis}<small>{site.aboutHistory.fields.caption}</small></b><b>{site.aboutHistory.fields.emphasis2}<small>{site.aboutHistory.fields.caption2}</small></b><b>{site.aboutHistory.fields.emphasis3}<small>{site.aboutHistory.fields.caption3}</small></b></div></div></motion.section><SectionExtras section={site.aboutHistory} /></>}
    {site.aboutContact.visible && <><section className="contact-band"><div className="container"><p>{site.aboutContact.fields.paragraph}</p><h2>{site.aboutContact.fields.heading}</h2><span>{site.aboutContact.fields.text}</span><div className="about-contact-details"><div><i>✉</i><p><small>{site.aboutContact.fields.caption}</small>{site.aboutContact.fields.paragraph2}</p></div><em/><div><i>⌕</i><p><small>{site.aboutContact.fields.caption2}</small>{site.aboutContact.fields.paragraph3}</p></div><em/><div><i>⌖</i><p><small>{site.aboutContact.fields.caption3}</small>{site.aboutContact.fields.paragraph4}</p></div></div><a className="button button-primary" href={mediaUrl(site.aboutContact.fields.link) || undefined}>{site.aboutContact.fields.linkLabel}</a></div></section><SectionExtras section={site.aboutContact} /></>}
    {site.aboutGoals.visible && <><section className="goals-section"><motion.div className="container" {...fade}><p className="page-kicker ruled-label">{site.aboutGoals.fields.eyebrow}</p><h2>{site.aboutGoals.fields.heading}</h2><div className="goals-grid">{site.aboutGoals.fields.goals.map(g=><article key={g.number}><b>{g.number}</b><div><h3>{g.title}</h3><p>{g.description}</p></div></article>)}</div></motion.div></section><SectionExtras section={site.aboutGoals} /></>}
  </Page>
}

function PastExecutiveCommittees() {
  const site = useSite()
  const terms = site.committeePast.fields.terms
  const [activeYear, setActiveYear] = useState('')
  const selected = terms.find(term => term.term === activeYear) ?? terms[0]
  if (!selected) return null
  return site.committeePast.visible ? <><section className="past-committee container">
    <h2>{site.committeePast.fields.heading}</h2>
    <p>{site.committeePast.fields.paragraph}</p>
    <div className="year-tabs" role="tablist" aria-label="Past executive committee years">
      {terms.map(({ term: year }) => <button type="button" role="tab" aria-selected={selected.term === year} className={selected.term === year ? 'active' : ''} onClick={() => setActiveYear(year)} key={year}>{year}</button>)}
    </div>
    <motion.div className="past-panel" role="tabpanel" key={selected.term} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25 }}>
      <p className="page-kicker">{selected.term}</p>
      <h3>{site.committeePast.fields.heading2}</h3>
      <div className="past-officers">{selected.officers.map(person => <article key={`${person.role}-${person.name}`}><span>{person.role}</span><strong>{person.name}</strong>{person.phone && <a href={`tel:${person.phone}`}>{person.phone}</a>}</article>)}</div>
      <p className="page-kicker past-members-title">{site.committeePast.fields.eyebrow}</p>
      <div className="past-members-list">{selected.members.map(({ name }) => <span key={name}>{name}</span>)}</div>
    </motion.div>
  </section><SectionExtras section={site.committeePast} /></> : null
}

export function CommitteePage() {
  const site = useSite()
  return <Page>{site.committeeIntro.visible && <><PageHero eyebrow={site.committeeIntro.fields.eyebrow} title={site.committeeIntro.fields.title} description={site.committeeIntro.fields.description}/><SectionExtras section={site.committeeIntro} /></>}
    {site.committeeCurrent.visible && <><motion.section className="committee-section container" {...fade}><h2>{site.committeeCurrent.fields.heading}</h2><p>{site.committeeCurrent.fields.paragraph}</p><p className="page-kicker">{site.committeeCurrent.fields.eyebrow}</p><div className="people-grid">{site.committeeCurrent.fields.officers.map((p)=><article key={p.name}>{p.image && <img src={mediaUrl(p.image)} alt={p.name}/>}<strong>{p.name}</strong><span>{p.role}</span></article>)}</div><p className="page-kicker committee-members-label">{site.committeeCurrent.fields.eyebrow2}</p><div className="people-grid committee-members">{site.committeeCurrent.fields.members.map((p)=><article key={p.name}>{p.image && <img src={mediaUrl(p.image)} alt={p.name}/>}<strong>{p.name}</strong><span>{p.role}</span></article>)}</div></motion.section><SectionExtras section={site.committeeCurrent} /></>}
    {site.committeeAdvisory.visible && <><section className="soft-block"><div className="container advisory"><h2>{site.committeeAdvisory.fields.heading}</h2><p>{site.committeeAdvisory.fields.paragraph}</p><div>{site.committeeAdvisory.fields.advisors.map(({name})=><span key={name}>{name}</span>)}</div></div></section><SectionExtras section={site.committeeAdvisory} /></>}
    <PastExecutiveCommittees />
  </Page>
}

export function MembersPage() {
  const site = useSite()
  const [copied, setCopied] = useState(false)
  const [search, setSearch] = useState('')
  const [membership, setMembership] = useState('')
  const profiles = site.membersDirectory.fields.profiles
  const membershipTypes = [...new Set(profiles.map(profile => profile.role).filter(Boolean))]
  const filteredProfiles = profiles.filter(profile => profile.name.toLowerCase().includes(search.trim().toLowerCase()) && (!membership || membership === profile.role))
  const copyAccountNumber = async () => {
    const accountNumber = site.membersPayment.fields.accountNumber
    try {
      await navigator.clipboard.writeText(accountNumber)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = accountNumber
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      textarea.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }
  return <Page>{site.membersIntro.visible && <><PageHero eyebrow={site.membersIntro.fields.eyebrow} title={site.membersIntro.fields.title} description={site.membersIntro.fields.description}/><SectionExtras section={site.membersIntro} /></>}
    {site.membersDirectory.visible && <><section className="member-directory container"><h2>{site.membersDirectory.fields.heading}</h2><p>{site.membersDirectory.fields.paragraph}</p><div className="member-search"><input aria-label="Search by name" placeholder={site.membersDirectory.fields.placeholder} value={search} onChange={event => setSearch(event.target.value)}/><select aria-label="Membership type" value={membership} onChange={event => setMembership(event.target.value)}><option value="">{site.membersDirectory.fields.optionLabel}</option>{membershipTypes.map(type => <option key={type}>{type}</option>)}</select></div><div className="member-results-head"><span>{filteredProfiles.length}{' '}{site.membersDirectory.fields.text}</span><a href={mediaUrl(site.membersDirectory.fields.link) || undefined}>{site.membersDirectory.fields.linkLabel}</a></div><div className="member-profile-grid">{filteredProfiles.map((p)=><article key={p.name}>{p.image && <img src={mediaUrl(p.image)} alt={p.name}/>}<strong>{p.name}</strong><span>{p.role}</span></article>)}</div><div className="member-name-grid" id="member-list">{filteredProfiles.map(p=><span key={p.name}>{p.name}</span>)}</div></section><SectionExtras section={site.membersDirectory} /></>}
    {site.membersInfo.visible && <><section className="soft-block membership-info"><div className="container"><h2>{site.membersInfo.fields.heading}</h2><p>{site.membersInfo.fields.paragraph}</p><div className="membership-grid"><div className="membership-intro"><h3>{site.membersInfo.fields.heading2}</h3><i/><p>{site.membersInfo.fields.paragraph2}</p></div><div className="membership-cards"><article className="life-card"><h3>{site.membersInfo.fields.heading3}</h3><strong>{site.membersInfo.fields.emphasis}</strong><p>{site.membersInfo.fields.paragraph3}</p><ol><li>{site.membersInfo.fields.listItem}</li><li>{site.membersInfo.fields.listItem2}</li><li>{site.membersInfo.fields.listItem3}</li></ol><div><span>{site.membersInfo.fields.text}</span><b>{site.membersInfo.fields.emphasis2}</b></div></article><article><h3>{site.membersInfo.fields.heading4}</h3><strong>{site.membersInfo.fields.emphasis3}</strong><p>{site.membersInfo.fields.paragraph4}</p><div><span>{site.membersInfo.fields.text2}</span><b>{site.membersInfo.fields.emphasis4}</b></div></article><article><h3>{site.membersInfo.fields.heading5}</h3><p>{site.membersInfo.fields.paragraph5}</p></article></div></div></div></section><SectionExtras section={site.membersInfo} /></>}
    {site.membersPayment.visible && <><section className="payment-band" id="payment"><div className="container"><p className="page-kicker">{site.membersPayment.fields.eyebrow}</p><h2>{site.membersPayment.fields.heading}</h2><p className="payment-lead">{site.membersPayment.fields.paragraph}</p><div className="payment-card"><div className="ips-guide"><small>{site.membersPayment.fields.caption}</small><strong>{site.membersPayment.fields.emphasis}</strong><span>{site.membersPayment.fields.text}</span><aside><b>{site.membersPayment.fields.emphasis2}</b><p>{site.membersPayment.fields.paragraph2}</p></aside></div><div className="bank-details"><h3>{site.membersPayment.fields.heading2}</h3><dl><div><dt>{site.membersPayment.fields.detailLabel}</dt><dd>{site.membersPayment.fields.detailValue}</dd></div><div><dt>{site.membersPayment.fields.detailLabel2}</dt><dd>{site.membersPayment.fields.detailValue2}</dd></div><div><dt>{site.membersPayment.fields.detailLabel3}</dt><dd>{site.membersPayment.fields.detailValue3}</dd></div></dl><div className="account-number"><span><small>{site.membersPayment.fields.caption2}</small><b>{site.membersPayment.fields.accountNumber}</b></span><button type="button" className="button button-primary" onClick={copyAccountNumber}>{copied ? 'Copied!' : 'Copy account number'}</button></div></div></div></div></section><SectionExtras section={site.membersPayment} /></>}
    {site.membersApply.visible && <><section className="apply-section container" id="apply"><div className="apply-heading"><div><h2>{site.membersApply.fields.heading}</h2><p>{site.membersApply.fields.paragraph}</p></div></div><div className="application-intro"><p>{site.membersApply.fields.paragraph2}</p>{site.membersApply.fields.formLink && <a className="download-form" href={mediaUrl(site.membersApply.fields.formLink)}>{site.membersApply.fields.linkLabel}</a>}<a className="button button-primary" href={mediaUrl(site.membersApply.fields.link) || undefined}>{site.membersApply.fields.linkLabel2}</a></div></section><SectionExtras section={site.membersApply} /></>}
  </Page>
}

function CurrentRegistrationFees() {
  const { conferenceRegistration: section } = useSite()
  const fields = section.fields
  if (!section.visible) return null

  return <>
    <section className="fee-section container" id="registration">
      <div className="section-title-row">
        <div><p className="page-kicker">{fields.eyebrow}</p><h2>{fields.heading}</h2><span>{fields.text}</span></div>
      </div>
      <div className="registration-layout">
        <div>
          <div className="registration-table-wrap">
            <table className="registration-table" aria-label={fields.heading}>
              <thead><tr><th scope="col">{fields.categoryLabel}</th><th scope="col">{fields.nationalLabel}</th><th scope="col">{fields.indianLabel}</th></tr></thead>
              <tbody>{fields.fees.map(row => <tr key={row.category}><th scope="row">{row.category}</th><td>{row.nationalFee}</td><td>{row.indianFee}</td></tr>)}</tbody>
              <tfoot><tr><th scope="row">{fields.foreignLabel}</th><td colSpan={2}>{fields.foreignFee}</td></tr></tfoot>
            </table>
          </div>
          <div className="registration-note">
            <p>{fields.hotelNote}</p>
            <p>{fields.contactName} · <a href={`tel:${fields.contactPhone.replace(/[^+0-9]/g, '')}`}>{fields.contactPhone}</a></p>
          </div>
        </div>
        {fields.image && <a className="registration-poster" href={mediaUrl(fields.image)} target="_blank" rel="noreferrer"><MediaImage src={fields.image} alt={fields.altText} loading="lazy" /></a>}
      </div>
    </section>
    <SectionExtras section={section} />
  </>
}

export function ConferencePage() {
  const site = useSite()

  useEffect(() => {
    const section = window.location.hash.slice(1)
    if (section) document.getElementById(section)?.scrollIntoView()
  }, [])

  const intro = site.conferenceIntro.fields

  return <Page>{site.conferenceIntro.visible && <><section className="conference-page-hero"><div className="container split"><div><p className="page-kicker">{intro.eyebrow}</p><h1>{intro.title}</h1><p>{intro.paragraph}</p><aside>{intro.text}</aside>{intro.link && intro.linkLabel && <a className="button button-primary conference-register" href={mediaUrl(intro.link)}>{intro.linkLabel}</a>}</div><MediaImage src={intro.image} alt={intro.altText}/></div></section><SectionExtras section={site.conferenceIntro} /></>}
    {site.conferencePurpose.visible && <><section className="conference-intro container"><p className="page-kicker">{site.conferencePurpose.fields.eyebrow}</p><h2>{site.conferencePurpose.fields.heading}</h2><p>{site.conferencePurpose.fields.paragraph}</p><div className="three-cols"><article><h3>{site.conferencePurpose.fields.heading2}</h3><p>{site.conferencePurpose.fields.paragraph2}</p></article><article><h3>{site.conferencePurpose.fields.heading3}</h3><p>{site.conferencePurpose.fields.paragraph3}</p></article><article><h3>{site.conferencePurpose.fields.heading4}</h3><p>{site.conferencePurpose.fields.paragraph4}</p></article></div></section><SectionExtras section={site.conferencePurpose} /></>}
    <CurrentRegistrationFees />
    {site.conferenceHistory.visible && <><section className="conference-table container" id="previous-conferences"><p className="page-kicker">{site.conferenceHistory.fields.eyebrow}</p><h2>{site.conferenceHistory.fields.heading}</h2><a className="conference-row" href={mediaUrl(site.conferenceHistory.fields.link2) || undefined}><b>{site.conferenceHistory.fields.emphasis}</b><span>{site.conferenceHistory.fields.text}</span><small>{site.conferenceHistory.fields.caption}</small></a><a className="conference-row" href={mediaUrl(site.conferenceHistory.fields.link) || undefined}><b>{site.conferenceHistory.fields.emphasis2}</b><span>{site.conferenceHistory.fields.text2}</span><small>{site.conferenceHistory.fields.caption2}</small></a></section><SectionExtras section={site.conferenceHistory} /></>}
  </Page>
}

export function PreviousConferencePage() {
  const site = useSite()

  return <Page>
    <div className="container conference-back"><a className="inline-link" href="/conference">← Back to upcoming conference</a></div>
    {site.conferenceHighlights.visible && <><section className="soft-block conference-highlight"><div className="container"><p className="page-kicker">{site.conferenceHighlights.fields.eyebrow}</p><h1>{site.conferenceHighlights.fields.heading}</h1><h3>{site.conferenceHighlights.fields.heading2}</h3><div className="event-meta"><span><small>{site.conferenceHighlights.fields.caption}</small>{site.conferenceHighlights.fields.text}</span><span><small>{site.conferenceHighlights.fields.caption2}</small>{site.conferenceHighlights.fields.text2}</span></div><div className="highlight-grid"><div><h3>{site.conferenceHighlights.fields.heading3}</h3>{site.conferenceHighlights.fields.highlights.map(({text})=><p key={text}>◆ {text}</p>)}</div><aside><h3>{site.conferenceHighlights.fields.heading4}</h3><p>{site.conferenceHighlights.fields.paragraph}</p></aside></div></div></section><SectionExtras section={site.conferenceHighlights} /></>}
    {site.conferenceFees.visible && <><section className="fee-section container"><div className="section-title-row"><div><p className="page-kicker">{site.conferenceFees.fields.eyebrow}</p><h2>{site.conferenceFees.fields.heading}</h2><span>{site.conferenceFees.fields.text}</span></div><b>{site.conferenceFees.fields.emphasis}</b></div><div className="fee-table"><div className="fee-head"><span>{site.conferenceFees.fields.text2}</span><span>{site.conferenceFees.fields.text3}<br/><small>{site.conferenceFees.fields.caption}</small></span><span>{site.conferenceFees.fields.text4}<br/><small>{site.conferenceFees.fields.caption2}</small></span><span>{site.conferenceFees.fields.text5}</span></div>{site.conferenceFees.fields.fees.map(r=><div className="fee-row" key={r.category}><span>{r.category}</span><span>{r.earlyBird}</span><span>{r.regular}</span><span>{r.late}</span></div>)}</div></section><SectionExtras section={site.conferenceFees} /></>}
    {site.conferenceAbstracts.visible && <><section className="abstract-section"><div className="container"><div className="section-title-row"><div><p className="page-kicker">{site.conferenceAbstracts.fields.eyebrow}</p><h2>{site.conferenceAbstracts.fields.heading}</h2><span>{site.conferenceAbstracts.fields.text}</span></div><b>{site.conferenceAbstracts.fields.emphasis}<strong>{site.conferenceAbstracts.fields.emphasis2}</strong></b></div><div className="abstract-grid"><article><h3>{site.conferenceAbstracts.fields.heading2}</h3><ul><li>{site.conferenceAbstracts.fields.listItem}</li><li>{site.conferenceAbstracts.fields.listItem2}</li><li>{site.conferenceAbstracts.fields.listItem3}</li><li>{site.conferenceAbstracts.fields.listItem4}</li></ul><h3>{site.conferenceAbstracts.fields.heading3}</h3><ul><li>{site.conferenceAbstracts.fields.listItem5}</li><li>{site.conferenceAbstracts.fields.listItem6}</li></ul><h3>{site.conferenceAbstracts.fields.heading4}</h3><ul><li>{site.conferenceAbstracts.fields.listItem7}</li><li>{site.conferenceAbstracts.fields.listItem8}</li></ul></article><article><h3>{site.conferenceAbstracts.fields.heading5}</h3><p>{site.conferenceAbstracts.fields.paragraph}</p><h3>{site.conferenceAbstracts.fields.heading6}</h3><ul><li>{site.conferenceAbstracts.fields.listItem9}</li><li>{site.conferenceAbstracts.fields.listItem10}</li></ul><h3>{site.conferenceAbstracts.fields.heading7}</h3><ul><li>{site.conferenceAbstracts.fields.listItem11}</li><li>{site.conferenceAbstracts.fields.listItem12}</li><li>{site.conferenceAbstracts.fields.listItem13}</li></ul></article></div></div></section><SectionExtras section={site.conferenceAbstracts} /></>}
  </Page>
}

export function NoticesPage() {
  const site = useSite()
  const [category, setCategory] = useState('')
  const [search, setSearch] = useState('')
  const notices = site.noticesList.fields.entries
  const categories = [...new Set(notices.map(notice => notice.category).filter(Boolean))]
  const filtered = notices.filter(notice => (
    (!category || notice.category === category) &&
    [notice.title, notice.summary, notice.category].some(text => text.toLowerCase().includes(search.trim().toLowerCase()))
  ))
  return <Page>
    {site.noticesIntro.visible && <><PageHero eyebrow={site.noticesIntro.fields.eyebrow} title={site.noticesIntro.fields.title} description={site.noticesIntro.fields.description} /><SectionExtras section={site.noticesIntro} /></>}
    {site.noticesList.visible && <><section className="notices-page container">
      <div className="notice-filters">
        <button type="button" aria-pressed={!category} onClick={() => setCategory('')}>{site.noticesList.fields.buttonLabel}</button>
        {categories.map(value => <button key={value} type="button" aria-pressed={category === value} onClick={() => setCategory(value)}>{value}</button>)}
        <input aria-label="Search notices" placeholder={site.noticesList.fields.placeholder} value={search} onChange={event => setSearch(event.target.value)} />
      </div>
      {filtered.map(notice => notice.featured ? (
        <article className="notice-feature" key={notice.slug}>
          <MediaImage src={notice.image} alt={notice.altText} />
          <div><p><b>{notice.status}</b> · {notice.date}</p><h2>{notice.title}</h2><span>{notice.summary}</span>
            {notice.deadline && <div className="notice-facts"><small>{site.noticesList.fields.caption}<strong>{notice.deadline}</strong></small></div>}
            <div className="notice-actions"><a className="button button-primary" href={noticePath(notice.slug)}>{site.noticesList.fields.linkLabel}</a>
              {notice.actionLink && <a href={mediaUrl(notice.actionLink)}>{notice.actionLabel}</a>}
            </div>
          </div>
        </article>
      ) : (
        <a className="notice-list-row" href={noticePath(notice.slug)} key={notice.slug}>
          <MediaImage src={notice.image} alt={notice.altText} /><div><p>{notice.category} · {notice.date}</p><h3>{notice.title}</h3><span>{notice.summary}</span></div>
          <aside><b>{notice.status}</b>{notice.venue && <small>{notice.venue}</small>}</aside>
        </a>
      ))}
      {filtered.length === 0 && <p className="notice-count">{site.noticesList.fields.paragraph}</p>}
    </section><SectionExtras section={site.noticesList} /></>}
  </Page>
}

export function NoticeDetailPage() {
  const site = useSite()
  const slug = window.location.pathname.split('/').filter(Boolean)[1]
  const detail = site.noticesList.visible && site.noticesList.fields.entries.find(notice => notice.slug === slug)
  if (!detail) return <Page><section className="notice-detail container"><h1>Notice not found</h1><a href="/notices">Back to notices</a></section></Page>
  return <Page>
    <article className="notice-detail container"><p className="page-kicker">{detail.category} · {detail.status}</p><h1>{detail.title}</h1><span>{detail.subtitle || detail.summary}</span>
      {site.noticeDetail.visible && <div className="detail-meta">{detail.theme && <span>{site.noticeDetail.fields.text}<b>{detail.theme}</b></span>}{detail.date && <span>{site.noticeDetail.fields.text2}<b>{detail.date}</b></span>}{detail.venue && <span>{site.noticeDetail.fields.text3}<b>{detail.venue}</b></span>}{detail.organiser && <span>{site.noticeDetail.fields.text4}<b>{detail.organiser}</b></span>}</div>}
      <MediaImage className="notice-cover" src={detail.image} alt={detail.altText || detail.title} />
      {detail.body && <p className="cms-text">{detail.body}</p>}
      {detail.actionLink && <a className="button button-primary" href={mediaUrl(detail.actionLink)}>{detail.actionLabel}</a>}
      {site.noticeDetail.visible && (detail.chairman || detail.secretary) && <div className="organizers"><section><h2>{site.noticeDetail.fields.heading}</h2>
        <div className="two-cols">{detail.chairman && <p>{site.noticeDetail.fields.paragraph}<b>{detail.chairman}</b></p>}{detail.secretary && <p>{site.noticeDetail.fields.paragraph2}<b>{detail.secretary}</b></p>}</div>
        {site.noticeDetail.fields.committees.length > 0 && <h2>{site.noticeDetail.fields.heading2}</h2>}
        {site.noticeDetail.fields.committees.map((item, index) => <div className="committee-line" key={index}><strong>{item.title}</strong><span>{item.description}</span></div>)}
      </section></div>}
      {site.noticeDetail.visible && site.noticeDetail.fields.link && <a className="inline-link" href={mediaUrl(site.noticeDetail.fields.link)}>{site.noticeDetail.fields.linkLabel}</a>}
    </article>
  </Page>
}
function Lightbox({ images, initialIndex, onClose }: { images: { src: string; alt: string }[]; initialIndex: number; onClose: () => void }) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex)
  const touchStartX = useRef(0)
  const touchEndX = useRef(0)

  const goNext = useCallback(() => { setCurrentIndex(i => (i + 1) % images.length) }, [images.length])
  const goPrev = useCallback(() => { setCurrentIndex(i => (i - 1 + images.length) % images.length) }, [images.length])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') goNext()
      if (e.key === 'ArrowLeft') goPrev()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => { window.removeEventListener('keydown', handleKeyDown); document.body.style.overflow = '' }
  }, [onClose, goNext, goPrev])

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => { touchStartX.current = e.touches[0].clientX; touchEndX.current = e.touches[0].clientX }
  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => { touchEndX.current = e.touches[0].clientX }
  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current
    if (Math.abs(diff) > 50) {
      if (diff > 0) goNext()
      else goPrev()
    }
  }

  return (
    <AnimatePresence>
      <motion.div className="lightbox-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        <button className="lightbox-close" onClick={onClose} aria-label="Close lightbox">✕</button>
        <button className="lightbox-prev" onClick={e => { e.stopPropagation(); goPrev() }} aria-label="Previous photo">‹</button>
        <motion.div
          className="lightbox-content"
          key={currentIndex}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          onClick={e => e.stopPropagation()}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <img src={images[currentIndex].src} alt={images[currentIndex].alt} />
        </motion.div>
        <button className="lightbox-next" onClick={e => { e.stopPropagation(); goNext() }} aria-label="Next photo">›</button>
        <div className="lightbox-counter">{currentIndex + 1} / {images.length}</div>
      </motion.div>
    </AnimatePresence>
  )
}

export function GalleryPage() {
  const site = useSite()
  const [lightbox, setLightbox] = useState<{ images: { src: string; alt: string }[]; index: number } | null>(null)
  return <Page>
    {site.galleryIntro.visible && <><PageHero eyebrow={site.galleryIntro.fields.eyebrow} title={site.galleryIntro.fields.title} description={site.galleryIntro.fields.description} /><SectionExtras section={site.galleryIntro} /></>}
    {site.galleryAlbums.visible && <><section className="gallery-page container">
      {site.galleryAlbums.fields.albums.map((album, index) => {
        const images = album.photos.filter(photo => photo.image).map(photo => ({src: mediaUrl(photo.image), alt:photo.altText}))
        return <article className="album" key={index}>
          <header><div><p>{site.galleryAlbums.fields.paragraph}{' '}{images.length}{' '}{site.galleryAlbums.fields.paragraph2}</p><h2>{album.title}</h2><p>{album.description}</p></div>
            {images.length > 0 && <button type="button" onClick={() => setLightbox({images,index:0})}>{site.galleryAlbums.fields.buttonLabel}</button>}
          </header>
          <div>{images.slice(0,8).map((image, index) => <button className="album-photo-button" type="button" key={index} onClick={() => setLightbox({images,index})} aria-label={image.alt || `View photo ${index + 1}`}>
            <img src={image.src} alt={image.alt}/></button>)}</div>
        </article>
      })}
      {lightbox && <Lightbox images={lightbox.images} initialIndex={lightbox.index} onClose={() => setLightbox(null)} />}
    </section><SectionExtras section={site.galleryAlbums} /></>}
  </Page>
}

export function ContactPage() {
  const site = useSite()
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'sending') return
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form))
    setStatus('sending')
    try {
      await sendEnquiry(data)
      form.reset()
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }
  return <Page>
    {site.contactIntro.visible && <><PageHero eyebrow={site.contactIntro.fields.eyebrow} title={site.contactIntro.fields.title} description={site.contactIntro.fields.description} /><SectionExtras section={site.contactIntro} /></>}
    {site.contactDetails.visible && <><section className="contact-page soft-block"><div className="container">
      <p className="page-kicker">{site.contactDetails.fields.eyebrow}</p><div className="contact-layout">
        <aside><h2>{site.contactDetails.fields.heading}</h2><strong>{site.contactDetails.fields.emphasis}</strong><span>{site.contactDetails.fields.text}</span><hr />
          <p>{site.contactDetails.fields.paragraph}<br/>{site.contactDetails.fields.paragraph2}</p>
          <p><a href={mediaUrl(site.contactDetails.fields.link) || undefined}>{site.contactDetails.fields.linkLabel}</a></p>
          <p><a href={mediaUrl(site.contactDetails.fields.link2) || undefined}>{site.contactDetails.fields.linkLabel2}</a></p>
        </aside>
        <form onSubmit={send}>
          <h2>{site.contactDetails.fields.heading2}</h2><span>{site.contactDetails.fields.text2}</span>
          <div><label>{site.contactDetails.fields.fieldLabel}<input name="firstName" required maxLength={100} autoComplete="given-name" placeholder={site.contactDetails.fields.placeholder}/></label>
            <label>{site.contactDetails.fields.fieldLabel2}<input name="lastName" required maxLength={100} autoComplete="family-name" placeholder={site.contactDetails.fields.placeholder2}/></label></div>
          <label>{site.contactDetails.fields.fieldLabel3}<input name="email" required type="email" maxLength={254} autoComplete="email" placeholder={site.contactDetails.fields.placeholder3}/></label>
          <label>{site.contactDetails.fields.fieldLabel4}<input name="phone" type="tel" maxLength={50} autoComplete="tel" placeholder={site.contactDetails.fields.placeholder4}/></label>
          <label>{site.contactDetails.fields.fieldLabel5}<textarea name="message" required maxLength={5000} placeholder={site.contactDetails.fields.placeholder5}/></label>
          <div hidden aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
          <button className="button button-primary" disabled={status === 'sending'}>{site.contactDetails.fields.buttonLabel}</button>
          {status === 'sent' && <p role="status">{site.contactDetails.fields.paragraph3}</p>}
          {status === 'error' && <p role="alert">{site.contactDetails.fields.paragraph4}</p>}
        </form>
      </div>
    </div></section><SectionExtras section={site.contactDetails} /></>}
  </Page>
}
