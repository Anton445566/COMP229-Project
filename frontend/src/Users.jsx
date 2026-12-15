import { ArrowRight, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import ResourceStatus from './ResourceStatus.jsx';
import { useResource } from './useResource.js';

export default function Users({ token, onSessionExpired }) {
  const { data, error, retry } = useResource('/users', token, onSessionExpired);

  return (
    <div className="workspace">
      <header className="workspace-heading">
        <h1>Users</h1>
        <p>See display names in Incident Tracker and manage your own account.</p>
      </header>
      <section className="panel content-panel" aria-labelledby="directory-title">
        <div className="section-heading directory-heading">
          <span className="icon-tile"><UsersRound size={21} /></span>
          <h2 id="directory-title">User directory</h2>
          {data && <span className="count">{data.users.length} {data.users.length === 1 ? 'user' : 'users'}</span>}
        </div>
        {!data ? <ResourceStatus error={error} retry={retry} loading="Loading users…" /> : (
          <ul className="directory-list">
            {data.users.map(user => (
              <li key={user._id}>
                <strong>{user.name}</strong>
                {user._id === data.currentUserId && (
                  <Link className="text-link" to="/profile">Manage your account <ArrowRight size={16} /></Link>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
