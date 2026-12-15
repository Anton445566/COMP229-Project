import { useState } from 'react';
import { ArrowRight, UserPlus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from './api.js';
import ProfileFields, { readProfileFields } from './ProfileFields.jsx';

export default function SignUp() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const profile = readProfileFields(form);
    if (!profile.name) {
      setError('Enter your name.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      const { user } = await api('/users/signup', {
        method: 'POST',
        body: { ...profile, password: form.get('password') }
      });
      navigate('/signin', { replace: true, state: { newAccountEmail: user.email } });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="sign-in panel" aria-labelledby="signup-title">
      <span className="icon-tile"><UserPlus size={22} /></span>
      <h1 id="signup-title">Create an account</h1>
      <p>Sign up to report and track your incidents.</p>
      <form className="form" onSubmit={submit}>
        {error && <p role="alert" className="error">{error}</p>}
        <ProfileFields autoComplete="username" />
        <div>
          <label>Password
            <input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} aria-describedby="password-help" required />
          </label>
          <p id="password-help" className="field-hint">Use at least 8 characters.</p>
        </div>
        <button className="button button-primary" type="submit" disabled={busy}>
          {busy ? 'Creating…' : 'Create account'} <ArrowRight size={18} />
        </button>
      </form>
      <p className="auth-link">Already have an account? <Link to="/signin">Sign in</Link></p>
    </section>
  );
}
