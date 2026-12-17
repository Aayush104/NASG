import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { login as loginApi } from '../api/auth';
import AuthCard from './AuthCard';
import PasswordField from './PasswordField';
import './Auth.css';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '', remember: false });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault(); setError(''); setLoading(true);
    const submittedEmail = event.currentTarget.elements.email.value.trim();
    const submittedPassword = event.currentTarget.elements.password.value;
    try {
      const data = await loginApi({ username: submittedEmail, password: submittedPassword });
      login(data, form.remember); navigate('/', { replace: true });
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Invalid email or password.');
    } finally { setLoading(false); }
  };

  return (
    <AuthCard title="Sign In">
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <label className="auth-field"><span>Email</span>
          <input name="email" type="text" autoComplete="username" placeholder="Enter your email" value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} required />
        </label>
        <PasswordField name="password" label="Password" placeholder="Enter your password" autoComplete="current-password"
          value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} required />
        <div className="auth-options auth-options-single">
          <label className="auth-check"><input type="checkbox" checked={form.remember}
            onChange={(event) => setForm((current) => ({ ...current, remember: event.target.checked }))} /><span>Remember me</span></label>
        </div>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="auth-primary" type="submit" disabled={loading}>{loading ? 'Signing In…' : 'Sign In'}</button>
      </form>
    </AuthCard>
  );
}
