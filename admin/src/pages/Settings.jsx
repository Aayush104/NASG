import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Icon } from '../components/ui/Icons';

const SECTIONS = ['General', 'Publishing', 'Notifications', 'Security'];

export default function Settings() {
  const ctx = useOutletContext();
  const notify = ctx?.notify ?? (() => {});

  const [activeSection, setActiveSection] = useState('General');
  const [form, setForm] = useState({
    name: 'Northstar Association',
    email: 'hello@northstar.org',
    timezone: 'Asia/Kathmandu',
    description: 'A community for people building meaningful change.',
    review: true,
    notifications: true,
    analytics: true,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    notify('Settings saved.');
  };

  const toggle = (key) => setForm(f => ({ ...f, [key]: !f[key] }));

  return (
    <div className="page-enter">
      <header className="page-header">
        <div>
          <p className="eyebrow">System</p>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Configure workspace identity, publishing and notifications.</p>
        </div>
        <div className="page-actions">
          <button className="button primary" id="saveSettingsBtn" form="settingsForm" type="submit">
            Save changes
          </button>
        </div>
      </header>

      <div className="settings-layout">
        <aside className="settings-nav">
          {SECTIONS.map(s => (
            <button
              key={s}
              className={activeSection === s ? 'active' : ''}
              onClick={() => setActiveSection(s)}
            >
              {s}
            </button>
          ))}
        </aside>

        <form className="panel settings-form" id="settingsForm" onSubmit={handleSubmit}>
          {activeSection === 'General' && (
            <>
              <section className="settings-section">
                <h3>Workspace details</h3>
                <p>The public identity used across administrative communications.</p>
                <div className="field-grid">
                  <div className="field">
                    <label htmlFor="settingsName">Organization name</label>
                    <input
                      className="input" id="settingsName" name="name"
                      value={form.name}
                      onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="settingsEmail">Contact email</label>
                    <input
                      className="input" id="settingsEmail" name="email" type="email"
                      value={form.email}
                      onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="settingsTimezone">Timezone</label>
                    <select
                      className="input" id="settingsTimezone" name="timezone"
                      value={form.timezone}
                      onChange={e => setForm(f => ({ ...f, timezone: e.target.value }))}
                    >
                      <option value="Asia/Kathmandu">Asia/Kathmandu</option>
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">America/New_York</option>
                      <option value="Europe/London">Europe/London</option>
                    </select>
                  </div>
                  <div className="field full">
                    <label htmlFor="settingsDescription">Description</label>
                    <textarea
                      className="textarea" id="settingsDescription" name="description"
                      value={form.description}
                      onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    />
                  </div>
                </div>
              </section>

              <section className="settings-section">
                <h3>Workflow</h3>
                <p>Control the default approval and publishing behavior.</p>
                <div className="toggle-row">
                  <div className="toggle-copy">
                    <strong>Require editorial review</strong>
                    <small>Drafts need approval before publishing</small>
                  </div>
                  <button
                    type="button"
                    className={`switch${form.review ? ' on' : ''}`}
                    onClick={() => toggle('review')}
                    aria-pressed={form.review}
                  />
                </div>
                <div className="toggle-row">
                  <div className="toggle-copy">
                    <strong>Administrative notifications</strong>
                    <small>Email administrators about pending tasks</small>
                  </div>
                  <button
                    type="button"
                    className={`switch${form.notifications ? ' on' : ''}`}
                    onClick={() => toggle('notifications')}
                    aria-pressed={form.notifications}
                  />
                </div>
                <div className="toggle-row">
                  <div className="toggle-copy">
                    <strong>Anonymous analytics</strong>
                    <small>Collect privacy-friendly usage statistics</small>
                  </div>
                  <button
                    type="button"
                    className={`switch${form.analytics ? ' on' : ''}`}
                    onClick={() => toggle('analytics')}
                    aria-pressed={form.analytics}
                  />
                </div>
              </section>
            </>
          )}

          {activeSection !== 'General' && (
            <section className="settings-section">
              <h3>{activeSection}</h3>
              <p>{activeSection} settings will be available in a future update.</p>
            </section>
          )}

          <footer className="settings-footer">
            <button className="button primary" type="submit">Save changes</button>
          </footer>
        </form>
      </div>
    </div>
  );
}
