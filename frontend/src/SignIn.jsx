import { useState } from 'react';
import { ArrowRight, LockKeyhole } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { api } from './api.js';

const notices = {
  deleted: 'Account deleted.',
  expired: 'Your session expired. Sign in again to continue.'
};

export default function SignIn({ onSignIn, sessionNotice }) {
  const { state } = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const newAccount = Boolean(state?.newAccountEmail);
  const notice = newAccount ? 'Account created. Sign in to continue.' : notices[sessionNotice];

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    setError('');
    setBusy(true);
    try {
      const { token } = await api('/users/signin', {
        method: 'POST',
        body: { email: data.get('email').trim(), password: data.get('password') }
      });
      onSignIn(token);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="sign-in panel" aria-labelledby="sign-in-title">
      <span className="icon-tile"><LockKeyhole size={22} /></span>
      <h1 id="sign-in-title">Sign in</h1>
      <p>Use your Incident Tracker account to report and review incidents.</p>
      <form className="form" onSubmit={submit}>
        {notice && !error && (
          <p role="status" className={!newAccount && sessionNotice === 'expired' ? 'notice' : 'success'}>{notice}</p>
        )}
        {error && <p role="alert" className="error">{error}</p>}
        <label>Email address
          <input name="email" type="email" defaultValue={state?.newAccountEmail} autoComplete="username" maxLength={254} required placeholder="you@example.com" />
        </label>
        <label>Password
          <input name="password" type="password" autoComplete="current-password" maxLength={128} required />
        </label>
        <button className="button button-primary" type="submit" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={18} />
        </button>
      </form>
      <p className="auth-link">New to Incident Tracker? <Link to="/signup">Create an account</Link></p>
    </section>
  );
}
