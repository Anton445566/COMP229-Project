import { useState } from 'react';
import { Pencil, UserRound } from 'lucide-react';
import { api } from './api.js';
import DeleteButton from './DeleteButton.jsx';
import ProfileFields, { readProfileFields } from './ProfileFields.jsx';
import ResourceStatus from './ResourceStatus.jsx';
import { useResource } from './useResource.js';

export default function Profile({ token, onSessionExpired, onAccountDeleted }) {
  const { data, setData, error, retry } = useResource('/users/me', token, onSessionExpired);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [saved, setSaved] = useState(false);

  function startEdit() {
    setSaved(false);
    setFormError('');
    setEditing(true);
  }

  async function save(event) {
    event.preventDefault();
    if (busy) return;
    const fields = readProfileFields(new FormData(event.currentTarget));
    if (!fields.name) {
      setFormError('Enter your name.');
      return;
    }
    setBusy(true);
    setFormError('');
    try {
      setData(await api(`/users/${data.user._id}`, { token, method: 'PATCH', body: fields }));
      setEditing(false);
      setSaved(true);
    } catch (failure) {
      if (failure.status === 401) onSessionExpired();
      else setFormError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function deleteAccount() {
    try {
      await api(`/users/${data.user._id}`, { token, method: 'DELETE' });
      onAccountDeleted();
    } catch (failure) {
      if (failure.status === 401) onSessionExpired();
      else throw failure;
    }
  }

  return (
    <div className="workspace">
      <header className="workspace-heading"><h1>My Profile</h1></header>
      <section className="panel content-panel" aria-labelledby="account-title">
        <div className="section-heading">
          <span className="icon-tile"><UserRound size={21} /></span>
          <h2 id="account-title">{editing ? 'Edit profile' : 'Account details'}</h2>
        </div>
        {!data && <ResourceStatus error={error} retry={retry} loading="Loading your profile…" />}
        {data && (editing ? (
          <form className="form" onSubmit={save}>
            {formError && <p className="error" role="alert">{formError}</p>}
            <ProfileFields user={data.user} />
            <div className="actions">
              <button className="button button-primary" type="submit" disabled={busy}>
                {busy ? 'Saving…' : 'Save changes'}
              </button>
              <button className="button button-secondary" type="button" disabled={busy} onClick={() => setEditing(false)}>Cancel</button>
            </div>
          </form>
        ) : (
          <>
            {saved && <p className="success detail-message" role="status">Profile updated.</p>}
            <dl className="details">
              <div><dt>Name</dt><dd>{data.user.name}</dd></div>
              <div><dt>Email address</dt><dd>{data.user.email}</dd></div>
            </dl>
            <div className="actions">
              <button className="button button-secondary" type="button" onClick={startEdit}>
                <Pencil size={16} /> Edit profile
              </button>
              <DeleteButton action="Delete account"
                description="This permanently deletes your account and ends access to your incidents." onDelete={deleteAccount} />
            </div>
          </>
        ))}
      </section>
    </div>
  );
}
