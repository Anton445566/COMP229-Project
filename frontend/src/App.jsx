import { lazy, Suspense, useCallback, useState } from 'react';
import { ArrowRight, LogOut } from 'lucide-react';
import { Link, Navigate, NavLink, Outlet, Route, Routes, useNavigate } from 'react-router-dom';
import Home from './Home.jsx';

const SignIn = lazy(() => import('./SignIn.jsx'));
const SignUp = lazy(() => import('./SignUp.jsx'));
const Incidents = lazy(() => import('./Incidents.jsx'));
const IncidentDetails = lazy(() => import('./IncidentDetails.jsx'));
const Profile = lazy(() => import('./Profile.jsx'));
const Users = lazy(() => import('./Users.jsx'));

const tokenKey = 'incident-tracker.session';

export default function App() {
  const navigate = useNavigate();
  const [token, setToken] = useState(() => sessionStorage.getItem(tokenKey));
  const [sessionNotice, setSessionNotice] = useState('');

  function signIn(nextToken) {
    sessionStorage.setItem(tokenKey, nextToken);
    setSessionNotice('');
    setToken(nextToken);
  }

  const clearSession = useCallback((notice = '') => {
    sessionStorage.removeItem(tokenKey);
    setSessionNotice(notice);
    setToken(null);
  }, []);

  const expireSession = useCallback(() => clearSession('expired'), [clearSession]);

  function signOut() {
    clearSession();
    navigate('/signin', { replace: true });
  }

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <div className="page-width header-inner">
          <Link to="/" className="brand">
            <img src="/incident-tracker.svg" alt="" width="40" height="40" />
            Incident Tracker
          </Link>
          <nav aria-label="Main navigation">
            <NavLink to="/" end>Home</NavLink>
            {token ? (
              <>
                <NavLink to="/incidents">Incidents</NavLink>
                <NavLink to="/users">Users</NavLink>
                <NavLink to="/profile">My Profile</NavLink>
                <button className="header-signin nav-button" type="button" onClick={signOut}>
                  Sign Out <LogOut size={16} />
                </button>
              </>
            ) : (
              <>
                <NavLink to="/signup">Sign up</NavLink>
                <NavLink className="header-signin" to="/signin">Sign in <ArrowRight size={16} /></NavLink>
              </>
            )}
          </nav>
        </div>
      </header>
      <main id="main-content" className="page-width" tabIndex={-1}>
        <Suspense fallback={<p className="workspace muted" role="status">Loading page…</p>}>
          <Routes>
            <Route path="/" element={<Home signedIn={Boolean(token)} />} />
            <Route
              path="/signin"
              element={token ? <Navigate to="/incidents" replace /> : (
                <SignIn onSignIn={signIn} sessionNotice={sessionNotice} />
              )}
            />
            <Route path="/signup" element={token ? <Navigate to="/profile" replace /> : <SignUp />} />
            <Route element={token ? <Outlet /> : <Navigate to="/signin" replace />}>
              <Route path="/incidents" element={<Incidents token={token} onSessionExpired={expireSession} />} />
              <Route path="/incidents/:id" element={<IncidentDetails token={token} onSessionExpired={expireSession} />} />
              <Route path="/users" element={<Users token={token} onSessionExpired={expireSession} />} />
              <Route path="/profile" element={(
                <Profile token={token} onSessionExpired={expireSession} onAccountDeleted={() => clearSession('deleted')} />
              )} />
            </Route>
            <Route path="*" element={(
              <section className="missing-page">
                <h1>Page not found</h1>
                <Link className="button button-primary" to="/">Back to home</Link>
              </section>
            )} />
          </Routes>
        </Suspense>
      </main>
    </>
  );
}
