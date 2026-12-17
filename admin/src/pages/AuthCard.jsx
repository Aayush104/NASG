import crmMark from '../assets/figma/crm-mark.svg';

export default function AuthCard({ title, description, children }) {
  return <main className="auth-shell"><section className="auth-card">
    <div className="auth-logo" aria-hidden="true"><img src={crmMark} alt="" /></div>
    <header className="auth-heading"><h1>{title}</h1>{description && <p>{description}</p>}</header>
    {children}
  </section></main>;
}
