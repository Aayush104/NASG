import { Icon } from '../components/ui/Icons';
import { useNavigate } from 'react-router-dom';

const BAR_HEIGHTS = [38, 51, 43, 68, 61, 77, 70, 89, 84, 96, 82, 100];

function SummaryCard({ label, value, delta, iconName, tint, caption }) {
  return (
    <article className="summary-card">
      <div className="summary-top">
        <span className="summary-label">{label}</span>
        <span className={`summary-icon tint-${tint}`}><Icon name={iconName} /></span>
      </div>
      <div className="summary-value">
        <strong>{value}</strong>
        <span className="delta">{delta}</span>
      </div>
      <small>{caption}</small>
    </article>
  );
}

export default function Reports() {
  const navigate = useNavigate();

  const exportCsv = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Page views', '68,400'],
      ['Engagement rate', '62.8%'],
      ['Event registrations', '486'],
      ['Member conversion', '8.7%'],
    ];
    const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'report.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page-enter">
      <header className="page-header">
        <div>
          <p className="eyebrow">Analytics</p>
          <h1 className="page-title">Reports</h1>
          <p className="page-subtitle">Understand content performance, audience growth and member activity.</p>
        </div>
        <div className="page-actions">
          <button className="button primary" id="exportReportBtn" onClick={exportCsv}>
            <Icon name="upload" />Export report
          </button>
        </div>
      </header>

      <section className="summary-grid">
        <SummaryCard label="Page views"          value="68.4k"  delta="+18.2%" iconName="eye"      tint="blue"   caption="vs previous 30 days" />
        <SummaryCard label="Engagement rate"     value="62.8%"  delta="+3.1%"  iconName="spark"    tint="violet" caption="average session quality" />
        <SummaryCard label="Event registrations" value="486"    delta="+9.4%"  iconName="calendar" tint="green"  caption="across 12 events" />
        <SummaryCard label="Member conversion"   value="8.7%"   delta="+1.2%"  iconName="users"    tint="yellow" caption="visitor to member" />
      </section>

      <section className="reports-layout" style={{ marginTop: 14 }}>
        <article className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Traffic overview</h2>
              <p className="panel-subtitle">Visits by week</p>
            </div>
            <span className="status status-active">+18.2%</span>
          </div>
          <div className="bar-chart">
            {BAR_HEIGHTS.map((h, i) => (
              <div key={i} className="bar-unit" style={{ '--height': `${h}%` }}>
                <i></i>
                <span>W{i + 1}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Traffic sources</h2>
              <p className="panel-subtitle">Where visitors came from</p>
            </div>
          </div>
          <div className="source-list">
            {[
              { label: 'Organic search', sub: 'Google, Bing and others', pct: '42.6%', delta: '+8.4%' },
              { label: 'Direct',         sub: 'Typed and bookmarked',    pct: '28.1%', delta: '+2.1%' },
              { label: 'Social',         sub: 'LinkedIn, Instagram',     pct: '18.4%', delta: '+11.5%' },
              { label: 'Referral',       sub: 'Partner websites',        pct: '10.9%', delta: '+1.8%' },
            ].map(row => (
              <div className="source-row" key={row.label}>
                <div>
                  <strong>{row.label}</strong>
                  <small>{row.sub}</small>
                </div>
                <span>{row.pct}<b>{row.delta}</b></span>
              </div>
            ))}
          </div>
        </article>

        <article className="panel export-card">
          <div>
            <h3>Build a custom report.</h3>
            <p>Choose metrics, date ranges and formats for your team.</p>
          </div>
          <button className="button" onClick={exportCsv}>
            Create report <Icon name="arrow" />
          </button>
        </article>
      </section>
    </div>
  );
}
