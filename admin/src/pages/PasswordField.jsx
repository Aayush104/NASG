import { useState } from 'react';

export default function PasswordField({ label, ...inputProps }) {
  const [visible, setVisible] = useState(false);
  return <label className="auth-field"><span>{label}</span><span className="auth-password-wrap">
    <input {...inputProps} type={visible ? 'text' : 'password'} />
    <button type="button" className="auth-eye" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible((value) => !value)}>
      {visible ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 3 18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 4.2A10.7 10.7 0 0 1 12 4c5.5 0 9 5 9 5a15.4 15.4 0 0 1-2.1 2.7M6.6 6.7C4.3 8.2 3 10 3 10s3.5 5 9 5c1 0 1.8-.1 2.6-.4" /></svg>
        : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.5-5 9.5-5 9.5 5 9.5 5-3.5 5-9.5 5-9.5-5-9.5-5Z"/><circle cx="12" cy="12" r="2.5" /></svg>}
    </button>
  </span></label>;
}
