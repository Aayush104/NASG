import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Icon } from '../components/ui/Icons';
import { getMemberById } from '../api/membership';
import { mediaUrl } from '../utils/mediaUrl';
import './RecordDetail.css';
import './MemberDetail.css';

const text = value => value === null || value === undefined || value === '' ? '—' : String(value);
const date = value => value ? new Date(value).toLocaleDateString('en', { dateStyle: 'medium' }) : '—';

function DetailGrid({ items }) {
  return <div className="member-detail-grid">{items.map(([label, value]) => <div key={label}><small>{label}</small><strong>{text(value)}</strong></div>)}</div>;
}

function AddressCard({ title, value = {} }) {
  return <section className="member-detail-section"><h2>{title}</h2><DetailGrid items={[
    ['Organisation', value.organization], ['Department', value.department], ['Designation', value.designation],
    ['Street address', value.streetAddress], ['City', value.city], ['State / Zone', value.stateOrZone],
    ['Postal code', value.postalCode], ['Country', value.country], ['Phone', value.phone], ['Email', value.email]
  ]} /></section>;
}

export default function MemberDetail() {
  const { id } = useParams();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getMemberById(id).then(data => { if (active) setMember(data); })
      .catch(() => { if (active) setError('This member could not be loaded.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <div className="member-detail-state">Loading member details…</div>;
  if (error || !member) return <div className="member-detail-state"><strong>{error || 'Member not found.'}</strong></div>;

  const application = member.application || {};
  const voucher = mediaUrl(member.paymentVoucherUrl);
  const initials = member.fullName?.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase();

  return <div className="record-detail-page member-detail-page page-enter"><div className="record-detail-shell">
    <section className={`record-detail-banner member-detail-banner${voucher ? '' : ' record-detail-person-banner'}`}>{voucher ? <a href={voucher} target="_blank" rel="noreferrer"><img src={voucher} alt="Uploaded payment voucher" /></a> : <div className="member-detail-placeholder"><span>{initials || 'MB'}</span><strong>No payment voucher</strong><small>A voucher image has not been uploaded.</small></div>}</section>
    <section className="record-detail-card"><div className="record-detail-heading"><div><h1>{member.fullName}</h1><p>{member.membershipTypeName}</p></div><div className="record-detail-badges"><span className={`record-detail-pill status-${String(member.status).toLowerCase()}`}>{member.statusLabel || member.status}</span></div></div><div className="record-detail-meta"><span><small>Member number</small><strong>{text(member.memberNumber)}</strong></span><span><small>Email</small><strong>{text(member.email)}</strong></span><span><small>Phone</small><strong>{text(member.phone)}</strong></span><span><small>Applied</small><strong>{date(member.applicationDate)}</strong></span></div>{voucher && <a className="voucher-view-link" href={voucher} target="_blank" rel="noreferrer"><Icon name="eye" />View payment voucher</a>}</section>
    <section className="record-detail-card record-detail-copy"><small>About this member</small><p>{member.address || application.professionalAddress?.organization || 'Member application and professional profile details.'}</p></section>
    <section className="member-detail-section"><h2>Membership overview</h2><DetailGrid items={[["Membership type", member.membershipTypeName], ["Status", member.statusLabel || member.status], ["Preferred mailing", application.preferredMailingAddress], ["Approval date", date(member.approvalDate)], ["Membership starts", date(member.membershipStartDate)], ["Membership ends", date(member.membershipEndDate)], ["Reviewed by", member.reviewedBy], ["Last updated", date(member.updatedAt)]]} /></section>
    <AddressCard title="Professional address" value={application.professionalAddress} />
    <AddressCard title="Residence address" value={application.residenceAddress} />
    <section className="member-detail-section"><h2>Education</h2><div className="member-detail-list">{application.education?.length ? application.education.map((item, index) => <article key={`${item.level}-${index}`}><strong>{item.level || 'Qualification'}</strong><span>{text(item.degree)}</span><small>{text(item.institution)} · {date(item.dateAwarded)}</small></article>) : <p>No education details provided.</p>}</div></section>
    <section className="member-detail-section"><h2>Professional registration</h2><div className="member-detail-list">{application.professionalRegistrations?.length ? application.professionalRegistrations.map((item, index) => <article key={`${item.organization}-${index}`}><strong>{item.organization || 'Registration'}</strong><span>{text(item.registrationNumber)}</span><small>{date(item.registrationDate)}</small></article>) : <p>No registration details provided.</p>}</div></section>
    <section className="member-detail-section"><h2>Work experience</h2><div className="member-detail-list">{application.workExperience?.length ? application.workExperience.map((item, index) => <article key={index}><strong>{text(item.institutionOrPosition)}</strong><small>{date(item.date)}</small></article>) : <p>No work experience provided.</p>}</div></section>
  </div></div>;
}
