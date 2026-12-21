import { AdditionalWebsiteSections, useCurrentWebsitePage, useWebsiteContent, WebsiteImage, websiteImageUrl } from './website-content'
import { motion, AnimatePresence } from 'framer-motion'
import type { ReactNode, TouchEvent } from 'react'
import { useState, useEffect, useCallback, useRef } from 'react'
import { Header } from './components/Header'
import { Footer } from './components/Footer'

const fade = { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: .14 }, transition: { duration: .5, ease: 'easeOut' as const } }

function Page({ children }: { children: ReactNode }) {
  return <div className="site-shell"><Header /><motion.main initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.3}}>{children}<AdditionalWebsiteSections /></motion.main><Footer /></div>
}

function PageHero({ eyebrow, title, description, className = '' }: { eyebrow: string; title: string; description: string; className?: string }) {
  const edit = useWebsiteContent(useCurrentWebsitePage())
  if (!edit.show("hero")) return null
  return <section className={`page-hero ${className}`}><div className="container"><p>{eyebrow}</p><h1>{title}</h1><span>{description}</span></div></section>
}

export function PresidentMessagePage() {
  const edit = useWebsiteContent("leadership")

  return <Page><PageHero eyebrow={edit.text("hero.eyebrow-leadership-messages-2026-2028")} title={edit.text("hero.title-messages-from-the-president-general-secretary")} description={edit.text("hero.description-reflections-on-nasgs-work-priorities-and-responsibility")} />
    {edit.show("president") && <motion.section className="president-detail container" {...fade}><WebsiteImage src={edit.image("president.src-assets-president-png")} alt={edit.text("president.alt-prof-dr-sanjaya-paudyal")}/><div><p className="page-kicker">{edit.text("president.presidential-message-2026-2028")}</p><blockquote>{edit.text("president.it-is-my-great-honor-and-privilege")}</blockquote><div className="history-copy"><p>{edit.text("president.dear-esteemed-members-colleagues-and-friends-of")}</p><p>{edit.text("president.it-is-my-great-honor-and-privilege-2")}</p><p>{edit.text("president.nasg-was-established-in-year-2012-to")}</p><p>{edit.text("president.as-surgical-gastroenterology-continues-to-evolve-we")}</p><p>{edit.text("president.during-my-tenure-i-hope-to-further")}</p><p>{edit.text("president.i-firmly-believe-that-the-strength-of")}</p><p>{edit.text("president.with-unity-mutual-respect-and-a-shared")}</p><p>{edit.text("president.i-sincerely-thank-our-past-and-present")}</p><p>{edit.text("president.nasg-is-our-common-platform-and-its")}</p><p>{edit.text("president.with-warm-regards-and-best-wishes")}</p></div><strong>{edit.text("president.prof-dr-sanjaya-paudyal")}</strong><span>{edit.text("president.president-nepalese-association-of-surgical-gastroenterology-nasg")}</span></div></motion.section>}
    {edit.show("secretary") && <section className="soft-block" id="secretary"><motion.section className="president-detail container" {...fade}><WebsiteImage src={edit.image("secretary.src-figma-committee-04-png")} alt={edit.text("secretary.alt-prof-dr-tanka-prasad-bohara")}/><div><p className="page-kicker">{edit.text("secretary.general-secretarys-message-2026")}</p><blockquote>{edit.text("secretary.it-is-both-an-honour-and-a")}</blockquote><div className="history-copy"><p>{edit.text("secretary.my-association-with-nasg-dates-back-to")}</p><p>{edit.text("secretary.nasg-is-more-than-just-a-professional")}</p><p>{edit.text("secretary.as-we-move-forward-our-focus-will")}</p><p>{edit.text("secretary.i-sincerely-thank-our-senior-colleagues-past")}</p><p>{edit.text("secretary.it-has-been-a-privilege-to-be")}</p><p>{edit.text("secretary.together-let-us-continue-to-learn-collaborate")}</p></div><strong>{edit.text("secretary.prof-dr-tanka-prasad-bohara")}</strong><span>{edit.text("secretary.general-secretary-nepalese-association-of-surgical-gastroenterology")}</span></div></motion.section></section>}
  </Page>
}

export function AboutPage() {
  const edit = useWebsiteContent("about")
  const values = edit.data<string[][]>("purpose.values")
  const goals = edit.data<string[][]>("goals.goals")



  return <Page><PageHero className="about-hero" eyebrow={edit.text("hero.eyebrow-about-us")} title={edit.text("hero.title-about-nasg")} description={edit.text("hero.description-nepalese-association-of-surgical-gastroenterology-advancing-gastrointestinal")}/>
    {edit.show("association") && <motion.section className="about-detail split container" {...fade}><div><p className="page-kicker">{edit.text("association.who-we-are")}</p><h2>{edit.text("association.a-professional-home-for-gi-surgeons-in")}</h2><p>{edit.text("association.the-nepalese-association-of-surgical-gastroenterology-nasg")}</p></div><WebsiteImage src={edit.image("association.src-figma-about-surgery-png")} alt={edit.text("association.alt-surgical-team-at-work")}/></motion.section>}
    {edit.show("purpose") && <section className="soft-block"><motion.div className="container" {...fade}><p className="page-kicker">{edit.text("purpose.our-purpose")}</p><h2>{edit.text("purpose.what-nasg-stands-for")}</h2><p>{edit.text("purpose.nasg-was-founded-with-a-clear-mandate")}</p><div className="value-grid">{values.map(v=><article key={v[1]}><i>{v[0]}</i><h3>{v[1]}</h3><p>{v[2]}</p></article>)}</div></motion.div></section>}
    {edit.show("history") && <motion.section className="founded split container" {...fade}><WebsiteImage src={edit.image("history.src-figma-about-building-png")} alt={edit.text("history.alt-kathmandu-district-administration-office")}/><div><p className="page-kicker ruled-label">{edit.text("history.establishment")}</p><h2>{edit.text("history.founded-in-april-2013")}</h2><div className="history-copy"><p>{edit.text("history.nasg-was-established-in-april-2013-as")}</p><p>{edit.text("history.the-association-serves-as-a-unified-voice")}</p></div><div className="stats"><b>{edit.text("history.2013")}<small>{edit.text("history.year-founded")}</small></b><b>{edit.text("history.ngo")}<small>{edit.text("history.official-registration")}</small></b><b>{edit.text("history.nepal")}<small>{edit.text("history.national-reach")}</small></b></div></div></motion.section>}
    {edit.show("contact") && <section className="contact-band"><div className="container"><p>{edit.text("contact.get-in-touch")}</p><h2>{edit.text("contact.have-questions-or-want-to-join-nasg")}</h2><span>{edit.text("contact.reach-out-to-the-nasg-secretariat-for")}</span><div className="about-contact-details"><div><i>✉</i><p><small>{edit.text("contact.email")}</small>{edit.text("contact.info-nasg-org-np")}</p></div><em/><div><i>⌕</i><p><small>{edit.text("contact.phone")}</small>{edit.text("contact.977-1-000-0000")}</p></div><em/><div><i>⌖</i><p><small>{edit.text("contact.office")}</small>{edit.text("contact.apollo-info-center-kathmandu")}</p></div></div><a className="button button-primary" href={edit.link("contact.href-contact")}>{edit.text("contact.contact-the-secretariat")}</a></div></section>}
    {edit.show("goals") && <section className="goals-section"><motion.div className="container" {...fade}><p className="page-kicker ruled-label">{edit.text("goals.strategic-goals")}</p><h2>{edit.text("goals.our-commitments-to-nepals-surgical-community")}</h2><div className="goals-grid">{goals.map(g=><article key={g[0]}><b>{g[0]}</b><div><h3>{g[1]}</h3><p>{g[2]}</p></div></article>)}</div></motion.div></section>}
  </Page>
}

type Person = { name: string; role: string; photo: string; description: string }
type NoticeListItem = { slug: string; category: string; title: string; date: string; excerpt: string; image: string; status: string; note: string }
type NoticeRecord = { slug: string; kicker: string; title: string; subtitle: string; theme: string; date: string; venue: string; organiser: string; image: string; description: string; chairman: string; secretary: string }
type WebsiteAlbum = { title: string; photos: { photo: string; description: string }[] }

type PastCommittee = {
  year: string
  officers: Array<{ role: string; name: string; phone?: string }>
  members: string[]
}

function PastExecutiveCommittees() {
  const edit = useWebsiteContent("committee")
  const pastCommittees = edit.data<PastCommittee[]>("past.past-committees")

  const years = pastCommittees.map((term) => term.year)
  const [selectedYear, setActiveYear] = useState<string>()
  const selected = pastCommittees.find((term) => term.year === selectedYear) ?? pastCommittees[0]
  if (!selected || !edit.show("past")) return null
  const activeYear = selected.year
  return <section className="past-committee container">
    <h2>{edit.text("past.past-executive-committees")}</h2>
    <p>{edit.text("past.explore-earlier-leadership-teams-and-the-members")}</p>
    <div className="year-tabs" role="tablist" aria-label={edit.text("past.aria-label-past-executive-committee-years")}>
      {years.map(year => <button type="button" role="tab" aria-selected={activeYear === year} className={activeYear === year ? 'active' : ''} onClick={() => setActiveYear(year)} key={year}>{year}</button>)}
    </div>
    <motion.div className="past-panel" role="tabpanel" key={activeYear} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25 }}>
      <p className="page-kicker">{activeYear}</p>
      <h3>{edit.text("past.executive-committee")}</h3>
      <div className="past-officers">{selected.officers.map(person => <article key={`${person.role}-${person.name}`}><span>{person.role}</span><strong>{person.name}</strong>{person.phone && <a href={`tel:${person.phone}`}>{person.phone}</a>}</article>)}</div>
      <p className="page-kicker past-members-title">{edit.text("past.members")}</p>
      <div className="past-members-list">{selected.members.map(name => <span key={name}>{name}</span>)}</div>
    </motion.div>
  </section>
}

function FileDrop({ label }: { label: string }) {
  const edit = useWebsiteContent("members")

  return <label className="file-drop-field"><span>{label} <b>*</b></span><div className="file-drop"><i>⇧</i><strong>{edit.text("upload.drag-and-drop-files-here")}</strong><small>{edit.text("upload.pdf-png-or-docx-max-10-mb")}</small><em>{edit.text("upload.browse-files")}</em><input type="file" accept=".pdf,.png,.doc,.docx"/></div><small>{edit.text("upload.i-pdf-png-or-docx-maximum-10")}</small></label>
}

export function CommitteePage() {
  const edit = useWebsiteContent("committee")
  const officers = edit.data<Person[]>("current.officers")
  const members = edit.data<Person[]>("current.members")

  return <Page><PageHero eyebrow={edit.text("hero.eyebrow-committee")} title={edit.text("hero.title-executive-committee")} description={edit.text("hero.description-meet-the-current-executive-committee-of-the")}/>
    {edit.show("current") && <motion.section className="committee-section container" {...fade}><h2>{edit.text("current.current-executive-committee")}</h2><p>{edit.text("current.the-elected-leadership-guiding-nasgs-professional-academic")}</p><p className="page-kicker">{edit.text("current.officers-2")}</p><div className="people-grid">{officers.map(person => <article key={person.name}><WebsiteImage src={websiteImageUrl(person.photo)} alt={person.description || person.name} /><strong>{person.name}</strong><span>{person.role}</span></article>)}</div><p className="page-kicker committee-members-label">{edit.text("current.members-2")}</p><div className="people-grid committee-members">{members.map(person => <article key={person.name}><WebsiteImage src={websiteImageUrl(person.photo)} alt={person.description || person.name} /><strong>{person.name}</strong><span>{person.role}</span></article>)}</div></motion.section>}
    {edit.show("advisory") && <section className="soft-block"><div className="container advisory"><h2>{edit.text("advisory.advisory-board")}</h2><p>{edit.text("advisory.senior-advisors-supporting-the-associations-long-term")}</p><div>{edit.data<string[]>("advisory.advisors").map(n=><span key={n}>{n}</span>)}</div></div></section>}
    <PastExecutiveCommittees />
  </Page>
}

export function MembersPage() {
  const edit = useWebsiteContent("members")
  const members = edit.data<Person[]>("directory.people")

  const [copied, setCopied] = useState(false)
  const copyAccountNumber = async () => {
    const accountNumber = edit.text("payment.account-number-2")
    if (!accountNumber) return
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
  return <Page><PageHero eyebrow={edit.text("hero.eyebrow-members")} title={edit.text("hero.title-our-members")} description={edit.text("hero.description-explore-the-members-of-the-nepalese-association")}/>
    {edit.show("directory") && <section className="member-directory container"><h2>{edit.text("directory.member-directory")}</h2><p>{edit.text("directory.search-members-by-name-or-filter-by")}</p><div className="member-search"><input placeholder={edit.text("directory.placeholder-search-by-name")}/><select><option>{edit.text("directory.all-membership-types")}</option></select></div><div className="member-results-head"><span>{members.length} {edit.text("directory.member-count-label")}</span><a href={edit.link("directory.href-member-list")}>{edit.text("directory.view-all-members")}</a></div><div className="member-profile-grid">{members.map(person => <article key={person.name}><WebsiteImage src={websiteImageUrl(person.photo)} alt={person.description || person.name} /><strong>{person.name}</strong><span>{person.role}</span></article>)}</div><div className="member-name-grid" id="member-list">{members.map(person => <span key={person.name}>{person.name}</span>)}</div></section>}
    {edit.show("membership") && <section className="soft-block membership-info"><div className="container"><h2>{edit.text("membership.membership-information")}</h2><p>{edit.text("membership.become-a-member-of-the-nepalese-association")}</p><div className="membership-grid"><div className="membership-intro"><h3>{edit.text("membership.membership-that-advances-the-profession")}</h3><i/><p>{edit.text("membership.nasg-membership-connects-eligible-surgeons-and-allied")}</p></div><div className="membership-cards"><article className="life-card"><h3>{edit.text("membership.life-membership")}</h3><strong>{edit.text("membership.prerequisite-for-life-membership")}</strong><p>{edit.text("membership.surgeons-registered-with-the-nepal-medical-council")}</p><ol><li>{edit.text("membership.mch-or-equivalent-from-a-recognized-institute")}</li><li>{edit.text("membership.ms-or-equivalent-from-a-recognized-institute")}</li><li>{edit.text("membership.three-years-of-experience-following-ms-or")}</li></ol><div><span>{edit.text("membership.life-membership-fee")}</span><b>{edit.text("membership.nrs-10-000")}</b></div></article><article><h3>{edit.text("membership.associate-membership")}</h3><strong>{edit.text("membership.prerequisite-for-associate-membership")}</strong><p>{edit.text("membership.doctors-from-other-medical-specialties-except-surgical")}</p><div><span>{edit.text("membership.associate-membership-fee")}</span><b>{edit.text("membership.nrs-5-000")}</b></div></article><article><h3>{edit.text("membership.honorary-members")}</h3><p>{edit.text("membership.doctors-and-non-medical-professionals-national-or")}</p></article></div></div></div></section>}
    {edit.show("payment") && <section className="payment-band" id="payment"><div className="container"><p className="page-kicker">{edit.text("payment.membership-fee-payment")}</p><h2>{edit.text("payment.pay-securely-through-connect-ips")}</h2><p className="payment-lead">{edit.text("payment.use-the-verified-nasg-bank-details-below")}</p><div className="payment-card"><div className="ips-guide"><small>{edit.text("payment.connect-ips")}</small><strong>{edit.text("payment.complete-your-payment-before-submitting-the-application")}</strong><span>{edit.text("payment.open-connect-ips-add-nasg-as-the")}</span><aside><b>{edit.text("payment.keep-your-voucher")}</b><p>{edit.text("payment.upload-it-in-the-membership-application-below")}</p></aside></div><div className="bank-details"><h3>{edit.text("payment.verified-bank-account")}</h3><dl><div><dt>{edit.text("payment.bank")}</dt><dd>{edit.text("payment.himalayan-bank-maharajgunj-branch")}</dd></div><div><dt>{edit.text("payment.account-name")}</dt><dd>{edit.text("payment.nepalese-asso-of-surg-gastro-nasg")}</dd></div><div><dt>{edit.text("payment.account-type")}</dt><dd>{edit.text("payment.current-account-npr")}</dd></div></dl><div className="account-number"><span><small>{edit.text("payment.account-number")}</small><b>{edit.text("payment.account-number-2")}</b></span><button type="button" className="button button-primary" onClick={copyAccountNumber}>{copied ? edit.text("payment.copied") : edit.text("payment.copy-account-number")}</button></div></div></div></div></section>}
    {edit.show("application") && <section className="apply-section container" id="apply"><div className="apply-heading"><div><h2>{edit.text("application.apply-for-membership")}</h2><p>{edit.text("application.download-the-form-or-submit-it-online")}</p></div></div><div className="application-intro"><p>{edit.text("application.submit-the-completed-form-and-documents-to")}</p><a className="download-form" href={edit.link("application.href-application-form")}><img src="/figma/download-membership-form.svg" alt=""/>{edit.text("application.download-membership-form")}</a></div><form className="apply-form" id="application-form" onSubmit={event => event.preventDefault()}><p>{edit.text("application.personal-information")}</p><div><label><span className="field-label">{edit.text("application.name")} <b>*</b></span><input required placeholder={edit.text("application.placeholder-enter-your-full-name")}/></label><label><span className="field-label">{edit.text("application.email")} <b>*</b></span><input required type="email" placeholder={edit.text("application.placeholder-name-example-com")}/></label></div><p>{edit.text("application.documents")}</p><FileDrop label={edit.text("application.label-upload-membership-form")}/><FileDrop label={edit.text("application.label-upload-payment-voucher")}/><button type="submit" className="button button-primary">{edit.text("application.submit-membership-form")}</button></form></section>}
  </Page>
}

export function ConferencePage() {
  const edit = useWebsiteContent("conference")
  const highlights = edit.data<string[]>("highlights.highlights")


  return <Page>{edit.show("current") && <section className="conference-page-hero"><div className="container split"><div><p className="page-kicker">{edit.text("current.upcoming-conference")}</p><h1>{edit.text("current.4th-international-conference")}</h1><p>{edit.text("current.nasgs-annual-international-gathering-for-education-research")}</p><aside>{edit.text("current.conference-details-coming-soon")}</aside></div><WebsiteImage src={edit.image("current.src-figma-conference-audience-png")} alt={edit.text("current.alt-conference-audience")}/></div></section>}
    {edit.show("introduction") && <section className="conference-intro container"><p className="page-kicker">{edit.text("introduction.about-the-conference")}</p><h2>{edit.text("introduction.a-platform-for-progress-in-surgical-gastroenterology")}</h2><p>{edit.text("introduction.nasg-conferences-present-excellence-through-education-research")}</p><div className="three-cols"><article><h3>{edit.text("introduction.education-research")}</h3><p>{edit.text("introduction.share-advances-in-clinical-care-and-emerging")}</p></article><article><h3>{edit.text("introduction.collaboration")}</h3><p>{edit.text("introduction.connect-nepalese-gastroenterology-professionals-and-partners")}</p></article><article><h3>{edit.text("introduction.knowledge-exchange")}</h3><p>{edit.text("introduction.grow-care-through-shared-practice-and-discussion")}</p></article></div></section>}
    {edit.show("highlights") && <section className="soft-block conference-highlight"><div className="container"><p className="page-kicker">{edit.text("highlights.previous-conference-nasg")}</p><h2>{edit.text("highlights.3rd-international-conference")}</h2><h3>{edit.text("highlights.advancements-in-surgical-gastroenterology-bridging-borders-expanding")}</h3><div className="event-meta"><span><small>{edit.text("highlights.date")}</small>{edit.text("highlights.25-27-february-2024")}</span><span><small>{edit.text("highlights.venue")}</small>{edit.text("highlights.hotel-yak-yeti-kathmandu-nepal")}</span></div><div className="highlight-grid"><div><h3>{edit.text("highlights.conference-highlights")}</h3>{highlights.map(x=><p key={x}>◆ {x}</p>)}</div><aside><h3>{edit.text("highlights.culture-landscape-and-nepalese-hospitality")}</h3><p>{edit.text("highlights.hosted-in-the-kathmandu-valley-with-experiences")}</p></aside></div></div></section>}
    {edit.show("fees") && <section className="fee-section container"><div className="section-title-row"><div><p className="page-kicker">{edit.text("fees.previous-conference-nasg")}</p><h2>{edit.text("fees.previous-conference-registration-fees")}</h2><span>{edit.text("fees.indicative-registration-fees-for-the-3rd-international")}</span></div><b>{edit.text("fees.nasg-2024-registration")}</b></div><div className="fee-table"><div className="fee-head"><span>{edit.text("fees.category")}</span><span>{edit.text("fees.early-bird")}<br/><small>{edit.text("fees.up-to-15-dec-2023")}</small></span><span>{edit.text("fees.regular")}<br/><small>{edit.text("fees.16-dec-10-feb")}</small></span><span>{edit.text("fees.after-10-feb-2024")}</span></div>{edit.data<string[][]>("fees.fees").map(r=><div className="fee-row" key={r[0]}>{r.map(c=><span key={c}>{c}</span>)}</div>)}</div></section>}
    {edit.show("abstracts") && <section className="abstract-section"><div className="container"><div className="section-title-row"><div><p className="page-kicker">{edit.text("abstracts.previous-conference-nasg")}</p><h2>{edit.text("abstracts.call-for-abstracts-nasg-conference-2024")}</h2><span>{edit.text("abstracts.submission-guidelines-from-the-3rd-international-conference")}</span></div><b>{edit.text("abstracts.submission-deadline")}<strong>{edit.text("abstracts.15-february-2024")}</strong></b></div><div className="abstract-grid"><article><h3>{edit.text("abstracts.submission-categories")}</h3><ul><li>{edit.text("abstracts.original-research")}</li><li>{edit.text("abstracts.case-studies")}</li><li>{edit.text("abstracts.surgical-videos")}</li><li>{edit.text("abstracts.innovation-in-surgical-technique")}</li></ul><h3>{edit.text("abstracts.eligibility")}</h3><ul><li>{edit.text("abstracts.open-to-residents-specialists-and-young-surgeons")}</li><li>{edit.text("abstracts.work-must-be-original-and-not-previously")}</li></ul><h3>{edit.text("abstracts.submission-format")}</h3><ul><li>{edit.text("abstracts.background-aims-methods-and-conclusion")}</li><li>{edit.text("abstracts.maximum-length-300-words")}</li></ul></article><article><h3>{edit.text("abstracts.review-process")}</h3><p>{edit.text("abstracts.reviewed-by-a-scientific-panel-presenters-are")}</p><h3>{edit.text("abstracts.best-paper-awards")}</h3><ul><li>{edit.text("abstracts.awards-for-oral-and-poster-presentations")}</li><li>{edit.text("abstracts.certificates-presented-by-the-nasg")}</li></ul><h3>{edit.text("abstracts.submission-instructions")}</h3><ul><li>{edit.text("abstracts.submit-through-the-official-conference-website")}</li><li>{edit.text("abstracts.include-author-names-affiliations-and-email")}</li><li>{edit.text("abstracts.queries-abstracts-nasg-org-np")}</li></ul></article></div></div></section>}
    {edit.show("history") && <section className="conference-table container"><p className="page-kicker">{edit.text("history.previous-conferences")}</p><h2>{edit.text("history.previous-conferences-2")}</h2><div className="conference-row"><b>{edit.text("history.2024")}</b><span>{edit.text("history.3rd-international-conference")}</span><small>{edit.text("history.25-27-feb-2024-kathmandu")}</small></div><a className="conference-row" href={edit.link("history.href-notices-nasg-2019")}><b>{edit.text("history.2019")}</b><span>{edit.text("history.2nd-international-conference")}</span><small>{edit.text("history.20-21-dec-2019-anupam")}</small></a></section>}
  </Page>
}

export function NoticesPage() {
  const edit = useWebsiteContent("notices")
  const noticesData = edit.data<NoticeListItem[]>("list.notices-data")
 return <Page><PageHero eyebrow={edit.text("hero.eyebrow-")} title={edit.text("hero.title-notices")} description={edit.text("hero.description-announcements-calls-for-abstracts-training-and-membership")}/>
  {edit.show("list") && <section className="notices-page container"><div className="notice-filters"><b>{edit.text("list.all-notices")}</b><span>{edit.text("list.conferences")}</span><span>{edit.text("list.training")}</span><span>{edit.text("list.membership")}</span><span>{edit.text("list.guidelines")}</span><input placeholder={edit.text("list.placeholder-search-notices")}/></div><div className="notice-year-row"><h2>{edit.text("list.2026")}</h2><small>{edit.text("list.1-notice")}</small></div><article className="notice-feature"><WebsiteImage src={edit.image("list.src-figma-notice-02-jpeg")} alt={edit.text("list.alt-nasg-conference-meeting")}/><div><p><b>{edit.text("list.important")}</b> {edit.text("list.14-september-2026")}</p><h2>{edit.text("list.call-for-abstracts-12th-national-conference")}</h2><span>{edit.text("list.members-can-send-their-research-audits-and")}</span><div className="notice-facts"><small>{edit.text("list.last-date")}<strong>{edit.text("list.30-november-2026")}</strong></small><small>{edit.text("list.conference")}<strong>{edit.text("list.19-20-feb-2027-pokhara")}</strong></small></div><div className="notice-actions"><a className="button button-primary" href={edit.link("list.href-notices-nasg-2019")}>{edit.text("list.read-the-notice")}</a><a href={edit.link("list.href-notices-nasg-2019-2")}>{edit.text("list.submit-an-abstract")}</a></div></div></article><div className="notice-year-row"><h2>{edit.text("list.2019")}</h2><small>{noticesData.length} {edit.text("list.notices")}</small></div>{noticesData.map(n=><a className="notice-list-row" href={"/notices/" + encodeURIComponent(n.slug)} key={n.slug}><WebsiteImage src={websiteImageUrl(n.image)} alt="" /><div><p>{n.category} · {n.date}</p><h3>{n.title}</h3><span>{n.excerpt}</span></div><aside className={n.status === 'Open' ? 'notice-status-open' : 'notice-status-closed'}><b>●&nbsp; {n.status}</b>{n.note && <small>{n.note}</small>}</aside></a>)}<p className="notice-count">{edit.text("list.showing-all")} {noticesData.length + 2} {edit.text("list.notices-2")}</p></section>}
  </Page> }

export function NoticeDetailPage() {
  const edit = useWebsiteContent("notice-detail")
  const noticeDetails = edit.data<NoticeRecord[]>("details.notice-details")

  const notices = useWebsiteContent('notices').data<NoticeListItem[]>('list.notices-data')
  const slug = window.location.pathname.split('/').filter(Boolean).at(-1)
  const detail = noticeDetails.find((notice) => encodeURIComponent(notice.slug) === slug)
  const listing = notices.find((notice) => encodeURIComponent(notice.slug) === slug)
  if (!detail) return <Page><article className="notice-detail container">
    <h1>{listing?.title || edit.text('details.unavailable-title')}</h1>
    {listing && <><WebsiteImage className="notice-cover" src={websiteImageUrl(listing.image)} alt="" /><p>{listing.excerpt}</p></>}
    <a href="/notices">{edit.text('details.back-to-notices')}</a>
  </article></Page>
  return <Page>{edit.show("details") && <article className="notice-detail container"><p className="page-kicker">{detail.kicker}</p><h1>{detail.title}</h1><span>{detail.subtitle}</span><div className="detail-meta"><span>{edit.text("details.theme")}<b>{detail.theme}</b></span><span>{edit.text("details.date")}<b>{detail.date}</b></span><span>{edit.text("details.venue")}<b>{detail.venue}</b></span><span>{edit.text("details.organised-by")}<b>{detail.organiser}</b></span></div><WebsiteImage className="notice-cover" src={websiteImageUrl(detail.image)} alt={detail.description} /><div className="organizers"><section><h2>{edit.text("details.organizing-team")}</h2><div className="two-cols"><p>{edit.text("details.organising-chairman")}<b>{detail.chairman}</b></p><p>{edit.text("details.organising-secretary")}<b>{detail.secretary}</b></p></div><h2>{edit.text("details.committees-2")}</h2>{edit.data<string[]>("details.committees").map(x=><div className="committee-line" key={x}><strong>{x}</strong><span>{edit.text("details.chairman-and-committee-members")}</span></div>)}</section><aside><p className="page-kicker">{edit.text("details.member-secretariat")}</p><h3>{edit.text("details.mr-arjun-chand")}</h3><span>{edit.text("details.mobile")} <b>{edit.text("details.9851206644")}</b></span><span>{edit.text("details.phone")} <b>{edit.text("details.01-4477340")}</b></span></aside></div></article>}{edit.show("reply") && <section className="reply soft-block"><form className="container" onSubmit={e => e.preventDefault()}><h2>{edit.text("reply.leave-a-reply")}</h2><textarea placeholder={edit.text("reply.placeholder-share-a-question-or-thought-about-this")}/><div><input placeholder={edit.text("reply.placeholder-your-full-name")}/><input placeholder={edit.text("reply.placeholder-you-example-com")}/></div><input placeholder={edit.text("reply.placeholder-https")}/><button className="button button-primary">{edit.text("reply.post-comment")}</button></form></section>}</Page>
}

function Lightbox({ images, initialIndex, onClose }: { images: { src: string; alt: string }[]; initialIndex: number; onClose: () => void }) {
  const edit = useWebsiteContent("gallery")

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
        <button className="lightbox-close" onClick={onClose} aria-label={edit.text("lightbox.aria-label-close-lightbox")}>✕</button>
        <button className="lightbox-prev" onClick={e => { e.stopPropagation(); goPrev() }} aria-label={edit.text("lightbox.aria-label-previous-photo")}>‹</button>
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
        <button className="lightbox-next" onClick={e => { e.stopPropagation(); goNext() }} aria-label={edit.text("lightbox.aria-label-next-photo")}>›</button>
        <div className="lightbox-counter">{currentIndex + 1} / {images.length}</div>
      </motion.div>
    </AnimatePresence>
  )
}

export function GalleryPage() {
  const edit = useWebsiteContent("gallery")
  const galleries = edit.data<WebsiteAlbum[]>("albums.galleries")

  const [lightbox, setLightbox] = useState<{ images: { src: string; alt: string }[]; index: number } | null>(null)

  const openLightbox = (albumImages: { src: string; alt: string }[], index: number) => {
    setLightbox({ images: albumImages, index })
  }

  return <Page><PageHero eyebrow={edit.text("hero.eyebrow-gallery")} title={edit.text("hero.title-the-association-in-practice")} description={edit.text("hero.description-a-visual-record-of-learning-collaboration-and")}/>{edit.show("albums") && <section className="gallery-page container">{galleries.map(g => {
    const albumImages = g.photos.map(({ photo, description }) => ({ src: websiteImageUrl(photo), alt: description })).filter(({ src }) => Boolean(src))
    return (
      <article className="album" key={g.title}>
        <header>
          <div><p>{edit.text("albums.album")} {albumImages.length} {edit.text("albums.photos")}</p><h2>{g.title}</h2></div>
          {albumImages.length > 0 && <button type="button" className="album-open" onClick={() => openLightbox(albumImages, 0)}>{edit.text("albums.view-all")} {albumImages.length} {edit.text("albums.photos-2")}</button>}
        </header>
        <div>{albumImages.slice(0, 8).map((photo, index) => (
          <figure key={photo.src + index}>
            <button type="button" className="album-photo" onClick={() => openLightbox(albumImages, index)} aria-label={photo.alt || edit.text("albums.view-all-photos")}>
              <img src={photo.src} alt={photo.alt} loading="lazy" />
            </button>
            {index === 7 && albumImages.length > 8 && <figcaption>+{albumImages.length - 7}<small>{edit.text("albums.view-all-photos")}</small></figcaption>}
          </figure>
        ))}</div>
      </article>
    )
  })}</section>}
  {lightbox && <Lightbox images={lightbox.images} initialIndex={lightbox.index} onClose={() => setLightbox(null)} />}
  </Page>
}

export function ContactPage(){
  const edit = useWebsiteContent("contact")
return <Page><PageHero eyebrow={edit.text("hero.eyebrow-contact-us")} title={edit.text("hero.title-start-a-conversation-with-nasg")} description={edit.text("hero.description-contact-the-secretariat-for-membership-conference-education")}/>{edit.show("contact") && <section className="contact-page soft-block"><div className="container"><p className="page-kicker">{edit.text("contact.get-in-touch")}</p><div className="contact-layout"><aside><h2>{edit.text("contact.contact-details")}</h2><strong>{edit.text("contact.mr-arjun-chand")}</strong><span>{edit.text("contact.office-secretary")}</span><hr/><p>{edit.text("contact.apollo-information-center")}<br/>{edit.text("contact.kathmandu-nepal")}</p><p>{edit.text("contact.contact-nasg-org-np")}</p><p>{edit.text("contact.977-9851206644")}</p></aside><form onSubmit={e => e.preventDefault()}><h2>{edit.text("contact.send-an-enquiry")}</h2><span>{edit.text("contact.fields-marked-with-are-required-well-get")}</span><div><label>{edit.text("contact.first-name")}<input placeholder={edit.text("contact.placeholder-enter-your-first-name")}/></label><label>{edit.text("contact.last-name")}<input placeholder={edit.text("contact.placeholder-enter-your-last-name")}/></label></div><label>{edit.text("contact.email")}<input type="email" placeholder={edit.text("contact.placeholder-enter-your-email-address")}/></label><label>{edit.text("contact.phone-number")}<input placeholder={edit.text("contact.placeholder-977")}/></label><label>{edit.text("contact.description")}<textarea placeholder={edit.text("contact.placeholder-write-your-message-here")}/></label><button className="button button-primary">{edit.text("contact.send")}</button></form></div></div></section>}</Page>}
