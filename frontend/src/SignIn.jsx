import { useState } from 'react';
import { ArrowRight, LockKeyhole } from 'lucide-react';
import { api } from './api.js';

export default function SignIn({ onSignIn, sessionExpired }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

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
        {sessionExpired && !error && <p role="status" className="notice">Your session expired. Sign in again to continue.</p>}
        {error && <p role="alert" className="error">{error}</p>}
        <label>Email address
          <input name="email" type="email" autoComplete="username" maxLength={254} required placeholder="you@example.com" />
        </label>
        <label>Password
          <input name="password" type="password" autoComplete="current-password" maxLength={128} required />
        </label>
        <button className="button button-primary" type="submit" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={18} />
        </button>
      </form>
    </section>
  );
}
