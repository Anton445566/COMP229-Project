import { useCallback, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import Home from './Home.jsx';
import SignIn from './SignIn.jsx';
import Incidents from './Incidents.jsx';

const tokenKey = 'incident-tracker.session';

export default function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem(tokenKey));
  const [sessionExpired, setSessionExpired] = useState(false);

  function signIn(nextToken) {
    sessionStorage.setItem(tokenKey, nextToken);
    setSessionExpired(false);
    setToken(nextToken);
  }

  const expireSession = useCallback(() => {
    sessionStorage.removeItem(tokenKey);
    setSessionExpired(true);
    setToken(null);
  }, []);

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
            {token
              ? <NavLink to="/incidents">Incidents</NavLink>
              : <NavLink className="header-signin" to="/signin">Sign in <ArrowRight size={16} /></NavLink>}
          </nav>
        </div>
      </header>
      <main id="main-content" className="page-width" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home signedIn={Boolean(token)} />} />
          <Route
            path="/signin"
            element={token ? <Navigate to="/incidents" replace /> : (
              <SignIn onSignIn={signIn} sessionExpired={sessionExpired} />
            )}
          />
          <Route
            path="/incidents"
            element={token ? <Incidents token={token} onSessionExpired={expireSession} /> : (
              <Navigate to="/signin" replace />
            )}
          />
          <Route path="*" element={(
            <section className="missing-page">
              <h1>Page not found</h1>
              <Link className="button button-primary" to="/">Back to home</Link>
            </section>
          )} />
        </Routes>
      </main>
    </>
  );
}
