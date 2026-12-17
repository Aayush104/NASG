import { motion, AnimatePresence } from 'framer-motion'
import type { ReactNode, TouchEvent } from 'react'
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
  return <Page><PageHero eyebrow="LEADERSHIP MESSAGES · 2026–2028" title="Messages from the President & General Secretary." description="Reflections on NASG’s work, priorities, and responsibility to patients and colleagues." />
    <motion.section className="president-detail container" {...fade}><img src="/assets/president.png" alt="Prof. Dr. Sanjaya Paudyal"/><div><p className="page-kicker">PRESIDENTIAL MESSAGE · 2026–2028</p><blockquote>“It is my great honor and privilege to serve as the fifth President of the Nepalese Association of Surgical Gastroenterology (NASG) for the tenure of 2026-2028.”</blockquote><div className="history-copy"><p>Dear Esteemed Members, Colleagues, and Friends of the Nepalese Association of Surgical Gastroenterology,</p><p>It is my great honor and privilege to serve as the fifth President of the Nepalese Association of Surgical Gastroenterology (NASG) for the tenure of 2026-2028. I extend my warm greetings and sincere appreciation to all our members whose dedication and contributions have helped advance surgical gastroenterology in Nepal.</p><p>NASG was established in year 2012 to bring together surgeons with a shared interest in gastrointestinal, hepatobiliary, pancreatic, colorectal, and related surgical disciplines. Over the years, overcoming many challenges, it has evolved into an important platform for academic exchange, continuing medical education, professional collaboration, research, and advancement of surgical practice.</p><p>As surgical gastroenterology continues to evolve, we must remain committed to lifelong learning, evidence-based practice, research, innovation, and the adoption of contemporary surgical techniques and technologies. Above all, our efforts must remain focused on providing safe, ethical, compassionate, and high-quality care to our patients.</p><p>During my tenure, I hope to further strengthen NASG as a platform for academic excellence, research, professional development, and collaboration. We will continue to promote CME programs, conferences, workshops, skills training, and research opportunities, while encouraging young surgeons and trainees to actively participate in academic activities and contribute to the future of our specialty.</p><p>I firmly believe that the strength of NASG lies in its members. I encourage all surgeons interested in surgical gastroenterology to join and actively contribute to our association. Let us foster an inclusive environment where knowledge and experience are shared, young colleagues are encouraged, and meaningful national and international collaborations are developed.</p><p>With unity, mutual respect, and a shared commitment to excellence, I am confident that NASG will achieve greater milestones and contribute meaningfully to the advancement of surgical gastroenterology and patient care in Nepal.</p><p>I sincerely thank our past and present office bearers, senior colleagues, members, trainees, and well-wishers for their invaluable contributions. I look forward to your continued support and active participation as we take NASG forward.</p><p>NASG is our common platform, and its future depends on our collective commitment. Let us work together, learn together, and grow together—for the advancement of our profession and, above all, for the benefit of our patients.</p><p>With warm regards and best wishes,</p></div><strong>Prof. Dr. Sanjaya Paudyal</strong><span>President, Nepalese Association of Surgical Gastroenterology (NASG)</span></div></motion.section>
    <section className="soft-block" id="secretary"><motion.section className="president-detail container" {...fade}><img src="/figma/committee-04.png" alt="Prof. Dr. Tanka Prasad Bohara"/><div><p className="page-kicker">GENERAL SECRETARY’S MESSAGE · 2026</p><blockquote>“It is both an honour and a privilege to serve the Nepalese Association of Surgical Gastroenterology (NASG) as its General Secretary.”</blockquote><div className="history-copy"><p>My association with NASG dates back to 2013, when I had the privilege of serving as its Founding Joint Secretary. Over the years, I have witnessed the association grow, evolve, and establish itself as an important platform for advancing GI and HPB surgery in Nepal. Being part of this journey, from its formative days to my present responsibility as General Secretary in 2026, has been a truly rewarding experience.</p><p>NASG is more than just a professional organization. It represents a shared vision of bringing together surgeons, fostering academic exchange, encouraging research, promoting surgical education, and improving the standards of GI and HPB surgical care in Nepal. Our academic activities, conferences, workshops, and collaborative initiatives reflect our collective commitment to these goals.</p><p>As we move forward, our focus will remain on strengthening academic activities, creating opportunities for young surgeons and trainees, encouraging research and innovation, and building meaningful collaborations with national and international colleagues. I strongly believe that the continued growth of NASG depends on the active participation, collective wisdom, and shared commitment of all its members.</p><p>I sincerely thank our senior colleagues, past and present office bearers, executive committee members, teachers, mentors, and all members for their continued guidance, encouragement, and support. Their contributions have been instrumental in shaping NASG into what it is today.</p><p>It has been a privilege to be part of this journey since 2013, and I look forward to working together to take NASG to greater heights.</p><p>Together, let us continue to learn, collaborate, and advance GI and HPB surgery in Nepal.</p></div><strong>Prof. Dr. Tanka Prasad Bohara</strong><span>General Secretary, Nepalese Association of Surgical Gastroenterology (NASG)</span></div></motion.section></section>
  </Page>
}

export function AboutPage() {
  const values = [['◇','Advocacy & Rights','NASG is committed to protect the rights of gastro-intestinal surgeons practicing in Nepal and to create an ambience for professional exchange.'],['♙','Professional Excellence','NASG is committed to the professional and academic development of gastrointestinal surgeons.'],['▣','Education & Research','NASG promotes educational and research activity in surgical gastroenterology in Nepal.']]
  const goals = [['01','Rights Protection','Safeguarding the professional rights of GI surgeons across all regions of Nepal.'],['02','Knowledge Sharing','Creating a national platform for experience exchange and peer collaboration among surgeons.'],['03','Quality Surgical Services','Elevating standards to deliver scientific, evidence-based, and state-of-the-art GI surgical care.'],['04','Research & Education','Promoting academic activity in surgical gastroenterology to advance the field nationally.']]
  return <Page><PageHero className="about-hero" eyebrow="ABOUT US" title="About NASG" description="Nepalese Association of Surgical Gastroenterology - advancing gastrointestinal surgery in Nepal through education, advocacy, and professional excellence."/>
    <motion.section className="about-detail split container" {...fade}><div><p className="page-kicker">WHO WE ARE</p><h2>A Professional Home for GI Surgeons in Nepal</h2><p>The Nepalese Association of Surgical Gastroenterology (NASG) is an official, professional and non-profitable organization of surgeons involved in gastrointestinal surgery in Nepal. It was established in April 2013 as a Non-Governmental Organisation.</p></div><img src="/figma/about-surgery.png" alt="Surgical team at work"/></motion.section>
    <section className="soft-block"><motion.div className="container" {...fade}><p className="page-kicker">OUR PURPOSE</p><h2>What NASG Stands For</h2><p>NASG was founded with a clear mandate: to elevate the standard of gastrointestinal surgery across Nepal through a community of dedicated professionals.</p><div className="value-grid">{values.map(v=><article key={v[1]}><i>{v[0]}</i><h3>{v[1]}</h3><p>{v[2]}</p></article>)}</div></motion.div></section>
    <motion.section className="founded split container" {...fade}><img src="/figma/about-building.png" alt="Kathmandu District Administration Office"/><div><p className="page-kicker ruled-label">ESTABLISHMENT</p><h2>Founded in April 2013</h2><div className="history-copy"><p>NASG was established in April 2013 as a Non-Governmental Organisation and is officially registered at the Kathmandu District Administration Office. Since its founding, NASG has grown into the premier professional body for GI surgeons in Nepal.</p><p>The association serves as a unified voice for the surgical gastroenterology community, providing structured pathways for continuing professional development, peer collaboration, and knowledge exchange at a national level.</p></div><div className="stats"><b>2013<small>Year Founded</small></b><b>NGO<small>Official Registration</small></b><b>Nepal<small>National Reach</small></b></div></div></motion.section>
    <section className="contact-band"><div className="container"><p>GET IN TOUCH</p><h2>Have Questions or Want to Join NASG?</h2><span>Reach out to the NASG secretariat for enquiries about membership, conferences, education programmes, and general association matters.</span><div className="about-contact-details"><div><i>✉</i><p><small>EMAIL</small>info@nasg.org.np</p></div><em/><div><i>⌕</i><p><small>PHONE</small>+977 1 [000 0000]</p></div><em/><div><i>⌖</i><p><small>OFFICE</small>Apollo Info Center, Kathmandu</p></div></div><a className="button button-primary" href="/contact">Contact the Secretariat</a></div></section>
    <section className="goals-section"><motion.div className="container" {...fade}><p className="page-kicker ruled-label">STRATEGIC GOALS</p><h2>Our Commitments to Nepal's Surgical Community</h2><div className="goals-grid">{goals.map(g=><article key={g[0]}><b>{g[0]}</b><div><h3>{g[1]}</h3><p>{g[2]}</p></div></article>)}</div></motion.div></section>
  </Page>
}

const committee = [
  ['Prof. Dr. Sanjaya Paudyal','President'],['Prof. (Dr) Mukund Raj Joshi','Immediate Past President'],['Prof. (Dr) Devendra Poudel','Vice President'],['Prof. Dr. Tanka Prasad Bohara','General Secretary'],
  ['Prof. (Dr) Shailesh Pradhan','Treasurer'],['Dr Roshan Karki Deo','Joint Secretary'],['Dr Tulika Neupane Timilsina','Joint Treasurer'],['Dr Tilak Prasad Suwal','Executive Member'],
  ['Dr Manoj Shakya','Member'],['Dr Janendra Choudhary','Member'],['Dr Bhishma Shrestha','Member'],['Dr Sapana Khatri','Member']]

type PastCommittee = {
  officers: Array<{ role: string; name: string; phone?: string }>
  members: string[]
}

const pastCommittees: Record<string, PastCommittee> = {
  '2021–2023': {
    officers: [
      { role: 'President', name: 'Prof. (Dr) Mukund Raj Joshi' },
      { role: 'Immediate Past President', name: 'Prof. (Dr) Paleshwar Joshi Lakhey' },
      { role: 'Vice President', name: 'Prof. (Dr) Rabin Koirala' },
      { role: 'General Secretary', name: 'Dr Narendra Pandit' },
      { role: 'Treasurer', name: 'Prof. (Dr) Sanjaya Poudyal' },
      { role: 'Joint Secretary', name: 'Dr Sudip Khaniya' },
      { role: 'Joint Treasurer', name: 'Dr Tanka Prasad Bohara' },
    ],
    members: ['Dr Nabin Pokharel', 'Dr Sumita Pradhan', 'Dr Romeo Kansakar', 'Dr Narayan Belbase'],
  },
  '2018–2021': {
    officers: [
      { role: 'President', name: 'Dr. Paleswan Joshi Lakhey', phone: '9851055359' },
      { role: 'Immediate Past President', name: 'Dr. Sunil Shrestha', phone: '9851082442' },
      { role: 'Vice President', name: 'Dr. Ramesh Singh Bhandari', phone: '9841270203' },
      { role: 'General Secretary', name: 'Dr. Ramesh Singh Bhandari', phone: '9841270203' },
      { role: 'Treasurer', name: 'Dr. Vikal Chandra Shakya', phone: '9842173106' },
      { role: 'Joint Secretary', name: 'Dr. Abhishek Bhattarai' },
      { role: 'Joint Treasurer', name: 'Dr. Prakash Poudel' },
    ],
    members: ['Dr. Mukund Raj Joshi', 'Dr. Prabin Bikram Thapa', 'Dr. Sushil Rawal', 'Dr. Sanjaya Poudel', 'Dr. Rakesh Gupta'],
  },
  '2013–2017': {
    officers: [
      { role: 'President', name: 'Dr Sunil Shrestha' },
      { role: 'Vice President', name: 'Dr Paleswan Joshi Lakhey' },
      { role: 'General Secretary', name: 'Dr Ramesh Singh Bhandari' },
      { role: 'Treasurer', name: 'Dr Vikal Chandra Shakya' },
      { role: 'Joint Secretary', name: 'Dr Tanka Prasad Bohara' },
      { role: 'Joint Treasurer', name: 'Dr Sanjay Poudyal' },
    ],
    members: ['Dr Sushil Rawal', 'Dr Prabin Bikram Thapa', 'Dr Mukund Raj Joshi', 'Dr Rabin Koirala', 'Dr Sudip Khaniya'],
  },
}

function PastExecutiveCommittees() {
  const years = Object.keys(pastCommittees)
  const [activeYear, setActiveYear] = useState(years[0])
  const selected = pastCommittees[activeYear]
  return <section className="past-committee container">
    <h2>Past Executive Committees</h2>
    <p>Explore earlier leadership teams and the members who served with them.</p>
    <div className="year-tabs" role="tablist" aria-label="Past executive committee years">
      {years.map(year => <button type="button" role="tab" aria-selected={activeYear === year} className={activeYear === year ? 'active' : ''} onClick={() => setActiveYear(year)} key={year}>{year}</button>)}
    </div>
    <motion.div className="past-panel" role="tabpanel" key={activeYear} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25 }}>
      <p className="page-kicker">{activeYear}</p>
      <h3>Executive Committee</h3>
      <div className="past-officers">{selected.officers.map(person => <article key={`${person.role}-${person.name}`}><span>{person.role}</span><strong>{person.name}</strong>{person.phone && <a href={`tel:${person.phone}`}>{person.phone}</a>}</article>)}</div>
      <p className="page-kicker past-members-title">MEMBERS</p>
      <div className="past-members-list">{selected.members.map(name => <span key={name}>{name}</span>)}</div>
    </motion.div>
  </section>
}

function FileDrop({ label }: { label: string }) {
  return <label className="file-drop-field"><span>{label} <b>*</b></span><div className="file-drop"><i>⇧</i><strong>Drag and drop files here</strong><small>PDF, PNG or DOCX (max. 10 MB)</small><em>Browse Files</em><input type="file" accept=".pdf,.png,.doc,.docx"/></div><small>ⓘ PDF, PNG or DOCX · Maximum 10 MB</small></label>
}

export function CommitteePage() {
  return <Page><PageHero eyebrow="COMMITTEE" title="Executive Committee" description="Meet the current executive committee of the Nepalese Association of Surgical Gastroenterology."/>
    <motion.section className="committee-section container" {...fade}><h2>Current Executive Committee</h2><p>The elected leadership guiding NASG’s professional, academic and institutional work.</p><p className="page-kicker">OFFICERS</p><div className="people-grid">{committee.slice(0,8).map((p,i)=><article key={p[0]}><img src={`/figma/committee-${String(i+1).padStart(2,'0')}.png`} alt={p[0]}/><strong>{p[0]}</strong><span>{p[1]}</span></article>)}</div><p className="page-kicker committee-members-label">MEMBERS</p><div className="people-grid committee-members">{committee.slice(8).map((p,i)=><article key={p[0]}><img src={`/figma/committee-${String(i+9).padStart(2,'0')}.png`} alt={p[0]}/><strong>{p[0]}</strong><span>{p[1]}</span></article>)}</div></motion.section>
    <section className="soft-block"><div className="container advisory"><h2>Advisory Board</h2><p>Senior advisors supporting the association’s long-term direction and institutional continuity.</p><div>{['Prof. Mahesh Khakurel','Prof. C.L. Bhattachan','Prof. Krishna Prasad Singh','Prof. Manohar Lal Shrestha','Prof. Subodh Adhikari','Prof. Sunil Kumar Sharma','Prof. Shailesh Adhikary'].map(n=><span key={n}>{n}</span>)}</div></div></section>
    <PastExecutiveCommittees />
  </Page>
}

export function MembersPage() {
  const [copied, setCopied] = useState(false)
  const copyAccountNumber = async () => {
    const accountNumber = '002 04773630016'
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
  return <Page><PageHero eyebrow="MEMBERS" title="Our Members" description="Explore the members of the Nepalese Association of Surgical Gastroenterology."/>
    <section className="member-directory container"><h2>Member Directory</h2><p>Search members by name or filter by membership category.</p><div className="member-search"><input placeholder="Search by name"/><select><option>All membership types</option></select></div><div className="member-results-head"><span>4 MEMBERS</span><a href="#member-list">View all members ›</a></div><div className="member-profile-grid">{committee.slice(8).map((p,i)=><article key={p[0]}><img src={`/figma/committee-${String(i+9).padStart(2,'0')}.png`} alt={p[0]}/><strong>{p[0]}</strong><span>{p[1]}</span></article>)}</div><div className="member-name-grid" id="member-list">{committee.slice(8).map(p=><span key={p[0]}>{p[0]}</span>)}</div></section>
    <section className="soft-block membership-info"><div className="container"><h2>Membership Information</h2><p>Become a member of the Nepalese Association of Surgical Gastroenterology (NASG).</p><div className="membership-grid"><div className="membership-intro"><h3>Membership that advances the profession</h3><i/><p>NASG membership connects eligible surgeons and allied professionals to a national community committed to stronger education, research and surgical care.</p></div><div className="membership-cards"><article className="life-card"><h3>Life Membership</h3><strong>Prerequisite for Life Membership</strong><p>Surgeons registered with the Nepal Medical Council who fulfill any ONE of the following criteria can apply:</p><ol><li>MCh or equivalent from a recognized institute and recognized by the Nepal Medical Council as a gastrointestinal surgeon.</li><li>MS or equivalent from a recognized institute with 5 years of experience in surgical gastroenterology.</li><li>Three years of experience following MS or equivalent, with one year of clinical fellowship in surgical gastroenterology.</li></ol><div><span>Life Membership Fee</span><b>NRs. 10,000</b></div></article><article><h3>Associate Membership</h3><strong>Prerequisite for Associate Membership</strong><p>Doctors from other medical specialties, except surgical gastroenterology, and non-medical professionals interested in NASG may apply.</p><div><span>Associate Membership Fee</span><b>NRs. 5,000</b></div></article><article><h3>Honorary Members</h3><p>Doctors and non-medical professionals, national or international, who have made important contributions to surgical gastroenterology or NASG may be recognized as honorary members by the Executive Committee.</p></article></div></div></div></section>
    <section className="payment-band" id="payment"><div className="container"><p className="page-kicker">MEMBERSHIP FEE PAYMENT</p><h2>Pay securely through Connect IPS</h2><p className="payment-lead">Use the verified NASG bank details below, then upload the payment voucher with your application.</p><div className="payment-card"><div className="ips-guide"><small>CONNECT IPS</small><strong>Complete your payment before submitting the application.</strong><span>Open Connect IPS, add NASG as the beneficiary using the verified account details, and keep the successful transaction receipt.</span><aside><b>KEEP YOUR VOUCHER</b><p>Upload it in the membership application below.</p></aside></div><div className="bank-details"><h3>Verified bank account</h3><dl><div><dt>BANK</dt><dd>Himalayan Bank - Maharajgunj Branch</dd></div><div><dt>ACCOUNT NAME</dt><dd>NEPALESE ASSO OF SURG GASTRO (NASG)</dd></div><div><dt>ACCOUNT TYPE</dt><dd>Current Account - NPR</dd></div></dl><div className="account-number"><span><small>ACCOUNT NUMBER</small><b>002 04773630016</b></span><button type="button" className="button button-primary" onClick={copyAccountNumber}>{copied ? 'Copied!' : 'Copy account number'}</button></div></div></div></div></section>
    <section className="apply-section container" id="apply"><div className="apply-heading"><div><h2>Apply for Membership</h2><p>Download the form or submit it online with the required documents and proof of payment.</p></div></div><div className="application-intro"><p>Submit the completed form and documents to the Secretary, or send scanned copies with proof of payment to info@nasg.org.np.</p><a className="download-form" href="#application-form"><img src="/figma/download-membership-form.svg" alt=""/>Download Membership Form</a></div><form className="apply-form" id="application-form" onSubmit={event => event.preventDefault()}><p>PERSONAL INFORMATION</p><div><label><span className="field-label">Name <b>*</b></span><input required placeholder="Enter your full name"/></label><label><span className="field-label">Email <b>*</b></span><input required type="email" placeholder="name@example.com"/></label></div><p>DOCUMENTS</p><FileDrop label="Upload Membership Form"/><FileDrop label="Upload Payment Voucher"/><button type="submit" className="button button-primary">Submit Membership Form</button></form></section>
  </Page>
}

export function ConferencePage() {
  const highlights=['Keynote addresses and panel discussions','Cutting-edge research','Interactive workshops and patient presentations','Networking with professionals from around the world']
  return <Page><section className="conference-page-hero"><div className="container split"><div><p className="page-kicker">UPCOMING CONFERENCE</p><h1>4th International Conference</h1><p>NASG’s annual international gathering for education, research, collaboration and knowledge exchange in surgical gastroenterology.</p><aside>Conference details coming soon</aside></div><img src="/figma/conference-audience.png" alt="Conference audience"/></div></section>
    <section className="conference-intro container"><p className="page-kicker">ABOUT THE CONFERENCE</p><h2>A platform for progress in surgical gastroenterology</h2><p>NASG conferences present excellence through education, research and collaboration—bringing professionals together for meaningful knowledge and exchange.</p><div className="three-cols"><article><h3>Education & research</h3><p>Share advances in clinical care and emerging approaches.</p></article><article><h3>Collaboration</h3><p>Connect Nepalese gastroenterology professionals and partners.</p></article><article><h3>Knowledge exchange</h3><p>Grow care through shared practice and discussion.</p></article></div></section>
    <section className="soft-block conference-highlight"><div className="container"><p className="page-kicker">PREVIOUS CONFERENCE / NASG</p><h2>3rd International Conference</h2><h3>Advancements in Surgical Gastroenterology: Bridging Borders, Expanding Horizons</h3><div className="event-meta"><span><small>DATE</small>25–27 February 2024</span><span><small>VENUE</small>Hotel Yak & Yeti, Kathmandu, Nepal</span></div><div className="highlight-grid"><div><h3>Conference Highlights</h3>{highlights.map(x=><p key={x}>◆ {x}</p>)}</div><aside><h3>Culture, landscape and Nepalese hospitality</h3><p>Hosted in the Kathmandu Valley with experiences beyond the scientific sessions.</p></aside></div></div></section>
    <section className="fee-section container"><div className="section-title-row"><div><p className="page-kicker">PREVIOUS CONFERENCE / NASG</p><h2>Previous Conference Registration Fees</h2><span>Indicative registration fees for the 3rd International Conference. These fees do not apply to the upcoming 4th conference.</span></div><b>NASG 2024 — registration</b></div><div className="fee-table"><div className="fee-head"><span>Category</span><span>Early Bird<br/><small>Up to 15 Dec 2023</small></span><span>Regular<br/><small>16 Dec–10 Feb</small></span><span>After 10 Feb 2024</span></div>{[['National','NPR 10,000','NPR 12,500','NPR 15,000'],['International (SAARC)','$150','$200','$250'],['SAARC Delegate','NPR 6,000','NPR 7,500','NPR 10,000'],['Foreign delegates','$350','$450','$500']].map(r=><div className="fee-row" key={r[0]}>{r.map(c=><span key={c}>{c}</span>)}</div>)}</div></section>
    <section className="abstract-section"><div className="container"><div className="section-title-row"><div><p className="page-kicker">PREVIOUS CONFERENCE / NASG</p><h2>Call for Abstracts: NASG Conference 2024</h2><span>Submission guidelines from the 3rd International Conference.</span></div><b>SUBMISSION DEADLINE<strong>15 February 2024</strong></b></div><div className="abstract-grid"><article><h3>Submission Categories</h3><ul><li>Original Research</li><li>Case Studies</li><li>Surgical Videos</li><li>Innovation in Surgical Technique</li></ul><h3>Eligibility</h3><ul><li>Open to residents, specialists and young surgeons</li><li>Work must be original and not previously presented</li></ul><h3>Submission Format</h3><ul><li>Background, Aims, Methods and Conclusion</li><li>Maximum length: 300 words</li></ul></article><article><h3>Review Process</h3><p>Reviewed by a scientific panel. Presenters are notified after evaluation.</p><h3>Best Paper Awards</h3><ul><li>Awards for oral and poster presentations</li><li>Certificates presented by the NASG</li></ul><h3>Submission Instructions</h3><ul><li>Submit through the official conference website</li><li>Include author names, affiliations and email</li><li>Queries: abstracts@nasg.org.np</li></ul></article></div></div></section>
    <section className="conference-table container"><p className="page-kicker">PREVIOUS CONFERENCES</p><h2>Previous conferences</h2><div className="conference-row"><b>2024</b><span>3rd International Conference</span><small>25–27 Feb 2024 · Kathmandu</small></div><a className="conference-row" href="/notices/nasg-2019"><b>2019</b><span>2nd International Conference</span><small>20–21 Dec 2019 · Anupam</small></a></section>
  </Page>
}

const noticesData = [
  { slug: 'nasg-2019', category: 'Conference', title: 'Second International Conference of NASG (NASG 2019)', date: '20–21 Dec 2019', excerpt: 'Theme: GI and HPB cancers. See the organizing team and committee members.', image: '/figma/notice-03.jpeg', status: 'Closed', note: 'Hotel Radisson / Anupurna' },
  { slug: 'stroke-neurology', category: 'Conference', title: '6th Annual Conference On Stroke And Neurological Disorders', date: '04 Sep 2025', excerpt: 'Stroke Meet 2019 brings experts together to advance stroke and neurology care.', image: '/figma/notice-03.jpeg', status: 'Open', note: '19–20 Feb 2027 · Pokhara' },
  { slug: 'usa-session', category: 'Training', title: 'USA Information Session', date: '14 May 2019', excerpt: 'Popular Programs: Data Science, Business Analytics, Engineering, Business, Finance, MBA, Health Services Management, Marketing, Information Systems, Software Engineering.', image: '/figma/notice-04.jpeg', status: 'Open', note: '' },
  { slug: 'ropain-festival', category: 'Guidelines', title: 'Ropain | The Rice Planting Festival 2019', date: '12 Aug 2025', excerpt: 'Celebrate Nepal’s rice-planting festival in Khokana.', image: '/figma/notice-06.jpeg', status: 'Closed', note: '' },
]

export function NoticesPage() { return <Page><PageHero eyebrow="" title="Notices" description="Announcements, calls for abstracts, training and membership updates from the NASG office."/>
  <section className="notices-page container"><div className="notice-filters"><b>All notices</b><span>Conferences</span><span>Training</span><span>Membership</span><span>Guidelines</span><input placeholder="Search notices"/></div><div className="notice-year-row"><h2>2026</h2><small>1 notice</small></div><article className="notice-feature"><img src="/figma/notice-02.jpeg" alt="NASG conference meeting"/><div><p><b>Important</b> · 14 September 2026</p><h2>Call for abstracts: 12th National Conference</h2><span>Members can send their research, audits, and case reports to present at the conference.</span><div className="notice-facts"><small>Last date<strong>30 November 2026</strong></small><small>Conference<strong>19–20 Feb 2027 · Pokhara</strong></small></div><div className="notice-actions"><a className="button button-primary" href="/notices/nasg-2019">Read the notice</a><a href="/notices/nasg-2019">Submit an abstract&nbsp; ›</a></div></div></article><div className="notice-year-row"><h2>2019</h2><small>{noticesData.length} notices</small></div>{noticesData.map(n=><a className="notice-list-row" href={`/notices/${n.slug}`} key={n.slug}><img src={n.image} alt=""/><div><p>{n.category} · {n.date}</p><h3>{n.title}</h3><span>{n.excerpt}</span></div><aside className={n.status === 'Open' ? 'notice-status-open' : 'notice-status-closed'}><b>●&nbsp; {n.status}</b>{n.note && <small>{n.note}</small>}</aside></a>)}<p className="notice-count">Showing all {noticesData.length + 2} notices</p></section>
  </Page> }

const noticeDetails: Record<string, { kicker: string; title: string; subtitle: string; theme: string; date: string; venue: string; organiser: string; image: string; chairman: string; secretary: string }> = {
  'nasg-2019': { kicker: 'Conference · Past event', title: 'Second International Conference of Nepalese Association of Surgical Gastroenterology', subtitle: 'NASG 2019', theme: 'GI and HPB Cancers', date: '20–21 December 2019', venue: 'Hotel Radisson / Anupurna', organiser: 'NASG', image: '/figma/notice-03.jpeg', chairman: 'Dr Paleswar Joshi Lakhey', secretary: 'Dr Rabin Koirala' },
  'conference-registration': { kicker: 'Conference · Upcoming', title: 'Early registration for the 12th National Conference is now open', subtitle: '12th National Conference', theme: 'Surgical Gastroenterology', date: '19–20 February 2027', venue: 'Pokhara, Gandaki Province', organiser: 'NASG', image: '/figma/gallery-02.png', chairman: 'Prof. (Dr) Rabin Koirala', secretary: 'Dr Prabin BB Maharjan' },
  'regional-training-cme': { kicker: 'Training · Open', title: 'Regional training programme (CME)', subtitle: 'Continuing Medical Education', theme: 'Surgical Skills Development', date: '27 August 2026', venue: 'To be announced', organiser: 'NASG', image: '/figma/gallery-04.png', chairman: 'Prof. (Dr) Rabin Koirala', secretary: 'Dr Prabin BB Maharjan' },
  'safe-surgical-practice': { kicker: 'Guidelines · Published', title: 'New guide on safe surgical practice', subtitle: 'Practice Guidelines', theme: 'Patient Safety', date: '12 August 2026', venue: 'N/A', organiser: 'NASG', image: '/figma/gallery-05.png', chairman: 'Prof. (Dr) Rabin Koirala', secretary: 'Dr Prabin BB Maharjan' },
  'membership-renewal': { kicker: 'Membership · Reminder', title: 'Reminder: renew your membership', subtitle: 'Membership Renewal', theme: 'Membership', date: '04 August 2026', venue: 'N/A', organiser: 'NASG', image: '/figma/gallery-06.png', chairman: 'Prof. (Dr) Rabin Koirala', secretary: 'Dr Prabin BB Maharjan' },
}

export function NoticeDetailPage() {
  const slug = window.location.pathname.replace('/notices/', '')
  const detail = noticeDetails[slug] || noticeDetails['nasg-2019']
  return <Page><article className="notice-detail container"><p className="page-kicker">{detail.kicker}</p><h1>{detail.title}</h1><span>{detail.subtitle}</span><div className="detail-meta"><span>Theme<b>{detail.theme}</b></span><span>Date<b>{detail.date}</b></span><span>Venue<b>{detail.venue}</b></span><span>Organised by<b>{detail.organiser}</b></span></div><img className="notice-cover" src={detail.image} alt={detail.title}/><div className="organizers"><section><h2>Organizing team</h2><div className="two-cols"><p>Organising chairman<b>{detail.chairman}</b></p><p>Organising secretary<b>{detail.secretary}</b></p></div><h2>Committees</h2>{['Scientific committee','Reception and registration committee','Finance committee'].map(x=><div className="committee-line" key={x}><strong>{x}</strong><span>Chairman and committee members</span></div>)}</section><aside><p className="page-kicker">Member secretariat</p><h3>Mr Arjun Chand</h3><span>Mobile <b>9851206644</b></span><span>Phone <b>01-4477340</b></span></aside></div></article><section className="reply soft-block"><form className="container" onSubmit={e => e.preventDefault()}><h2>Leave a reply</h2><textarea placeholder="Share a question or thought about this notice..."/><div><input placeholder="Your full name"/><input placeholder="you@example.com"/></div><input placeholder="https://"/><button className="button button-primary">Post comment</button></form></section></Page>
}

const galleries: Array<[string, string, string[]]> = [['Health Conference Kathmandu','12',['01','02','03','04','05','06','07','08']],['Health Event Nepal','11',['08','05','09','10','11','12','01','02']]]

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
  const [lightbox, setLightbox] = useState<{ images: { src: string; alt: string }[]; index: number } | null>(null)

  const openLightbox = (albumImages: { src: string; alt: string }[], index: number) => {
    setLightbox({ images: albumImages, index })
  }

  return <Page><PageHero eyebrow="GALLERY" title="The association, in practice." description="A visual record of learning, collaboration, and professional exchange across NASG activities."/><section className="gallery-page container">{galleries.map(g => {
    const albumImages = g[2].map((n, i) => ({ src: `/figma/gallery-${n}.png`, alt: `${g[0]} ${i + 1}` }))
    return <article className="album" key={g[0]}><header><div><p>Album · {g[1]} photos</p><h2>{g[0]}</h2></div><a href="#">View all {g[1]} photos ›</a></header><div>{g[2].map((n, i) => <figure key={i} onClick={() => openLightbox(albumImages, i)} style={{ cursor: 'pointer' }}><img src={`/figma/gallery-${n}.png`} alt={`${g[0]} ${i + 1}`}/>{i === 7 && <figcaption>+{Number(g[1]) - 7}<small>View all photos</small></figcaption>}</figure>)}</div></article>
  })}</section>
  {lightbox && <Lightbox images={lightbox.images} initialIndex={lightbox.index} onClose={() => setLightbox(null)} />}
  </Page>
}

export function ContactPage(){return <Page><PageHero eyebrow="CONTACT US" title="Start a conversation with NASG." description="Contact the secretariat for membership, conference, education, and general association enquiries."/><section className="contact-page soft-block"><div className="container"><p className="page-kicker">GET IN TOUCH</p><div className="contact-layout"><aside><h2>Contact Details</h2><strong>Mr. Arjun Chand</strong><span>Office Secretary</span><hr/><p>⌖ Apollo Information Center,<br/>Kathmandu, Nepal</p><p>✉ contact@nasg.org.np</p><p>⌕ +977-9851206644</p></aside><form onSubmit={e => e.preventDefault()}><h2>Send an enquiry</h2><span>Fields marked with * are required. We'll get back to you within 24 hours.</span><div><label>First name *<input placeholder="Enter your first name"/></label><label>Last name *<input placeholder="Enter your last name"/></label></div><label>Email *<input type="email" placeholder="Enter your email address"/></label><label>Phone Number<input placeholder="+977"/></label><label>Description<textarea placeholder="Write your message here..."/></label><button className="button button-primary">Send</button></form></div></div></section></Page>}
