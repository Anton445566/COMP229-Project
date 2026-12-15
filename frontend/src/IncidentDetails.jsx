import { useState } from 'react';
import { ArrowLeft, Pencil } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from './api.js';
import DeleteButton from './DeleteButton.jsx';
import IncidentFields, { dateFormat, readIncidentFields, severityLabels, statusLabels } from './IncidentFields.jsx';
import ResourceStatus from './ResourceStatus.jsx';
import { useResource } from './useResource.js';

export default function IncidentDetails(props) {
  const { id } = useParams();
  return <Details key={id} id={id} {...props} />;
}

function Details({ id, token, onSessionExpired }) {
  const navigate = useNavigate();
  const path = `/incidents/${encodeURIComponent(id)}`;
  const { data, setData, error, retry } = useResource(path, token, onSessionExpired);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [saved, setSaved] = useState(false);
  const incident = data?.incident;

  function edit() {
    setSaved(false);
    setFormError('');
    setEditing(true);
  }

  async function save(event) {
    event.preventDefault();
    if (busy) return;
    const fields = readIncidentFields(new FormData(event.currentTarget));
    if (!fields.title || !fields.description) {
      setFormError('Enter a title and description.');
      return;
    }
    setFormError('');
    setBusy(true);
    try {
      setData(await api(path, { token, method: 'PATCH', body: fields }));
      setEditing(false);
      setSaved(true);
    } catch (failure) {
      if (failure.status === 401) onSessionExpired();
      else setFormError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function deleteIncident() {
    try {
      await api(path, { token, method: 'DELETE' });
      navigate('/incidents', { replace: true, state: { notice: `Incident deleted: ${incident.title}` } });
    } catch (failure) {
      if (failure.status === 401) onSessionExpired();
      else throw failure;
    }
  }

  return (
    <div className="workspace">
      <header className="workspace-heading">
        <Link className="text-link back-link" to="/incidents"><ArrowLeft size={16} /> Back to incidents</Link>
        <h1>{editing ? 'Edit incident' : incident?.title ?? 'Incident details'}</h1>
      </header>
      <section className="panel content-panel" aria-label={editing ? 'Incident editor' : 'Incident information'}>
        {!incident ? <ResourceStatus error={error} retry={retry} loading="Loading incident…" /> : editing ? (
          <form className="form compact-form" onSubmit={save}>
            {formError && <p role="alert" className="error">{formError}</p>}
            <IncidentFields incident={incident} />
            <div className="actions">
              <button className="button button-primary" type="submit" disabled={busy}>
                {busy ? 'Saving…' : 'Save changes'}
              </button>
              <button className="button button-secondary" type="button" disabled={busy} onClick={() => setEditing(false)}>Cancel</button>
            </div>
          </form>
        ) : (
          <>
            {saved && <p role="status" className="success detail-message">Incident updated.</p>}
            <dl className="details incident-details">
              <div><dt>Status</dt><dd><span className={`badge ${incident.status}`}>{statusLabels[incident.status]}</span></dd></div>
              <div><dt>Severity</dt><dd><span className={`severity ${incident.severity}`}>{severityLabels[incident.severity]}</span></dd></div>
              <div><dt>Reported</dt><dd><time dateTime={incident.createdAt}>{dateFormat.format(new Date(incident.createdAt))}</time></dd></div>
              <div className="description-detail"><dt>Description</dt><dd>{incident.description}</dd></div>
            </dl>
            <div className="actions">
              <button className="button button-secondary" type="button" onClick={edit}>
                <Pencil size={16} /> Edit incident
              </button>
              <DeleteButton action="Delete incident"
                description={`This permanently deletes “${incident.title}”.`} onDelete={deleteIncident} />
            </div>
          </>
        )}
      </section>
    </div>
  );
}
