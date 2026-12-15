import { useEffect, useState } from 'react';
import { ClipboardList, Plus } from 'lucide-react';
import { api } from './api.js';

const severityLabels = { low: 'Low', medium: 'Medium', high: 'High', critical: 'Critical' };
const statusLabels = { open: 'Open', in_progress: 'In progress', resolved: 'Resolved', closed: 'Closed' };
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });

export default function Incidents({ token, onSessionExpired }) {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [listError, setListError] = useState('');
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api('/incidents', { token, signal: controller.signal })
      .then(data => setIncidents(data.incidents))
      .catch(error => {
        if (controller.signal.aborted) return;
        if (error.status === 401) onSessionExpired();
        else setListError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [token, attempt, onSessionExpired]);

  function retryList() {
    setListError('');
    setLoading(true);
    setAttempt(previous => previous + 1);
  }

  async function createIncident(event) {
    event.preventDefault();
    if (saving || loading) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const title = data.get('title').trim();
    const description = data.get('description').trim();
    setFormError('');
    setNotice('');
    if (!title || !description) {
      setFormError('Enter a title and description.');
      return;
    }

    setSaving(true);
    try {
      const { incident } = await api('/incidents', {
        token,
        method: 'POST',
        body: { title, description, severity: data.get('severity') }
      });
      form.reset();
      setIncidents(items => [incident, ...items]);
      setNotice(`Incident created: ${incident.title}`);
    } catch (error) {
      if (error.status === 401) onSessionExpired();
      else setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="workspace">
      <header className="workspace-heading">
        <h1>My incidents</h1>
        <p>Report an issue and review the incidents you’ve logged.</p>
      </header>
      <div className="workspace-grid">
        <section className="panel incident-form" aria-labelledby="report-title">
          <div className="section-heading">
            <span className="icon-tile"><Plus size={21} /></span>
            <h2 id="report-title">Report an incident</h2>
          </div>
          <form className="form" onSubmit={createIncident}>
            {formError && <p role="alert" className="error">{formError}</p>}
            {notice && <p role="status" className="success">{notice}</p>}
            <label>Title
              <input name="title" maxLength={150} placeholder="e.g. Intake scanner offline" required />
            </label>
            <label>Description
              <textarea name="description" maxLength={4000} rows={4} placeholder="What happened?" required />
            </label>
            <label>Severity
              <select name="severity" defaultValue="medium">
                {Object.entries(severityLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <button className="button button-primary" type="submit" disabled={loading || saving || Boolean(listError)}>
              <Plus size={18} /> {saving ? 'Creating…' : 'Create incident'}
            </button>
          </form>
        </section>
        <section className="panel incident-list" aria-labelledby="list-title" aria-busy={loading}>
          <div className="section-heading list-heading">
            <h2 id="list-title">Incident list</h2>
            {!loading && !listError && (
              <span className="count">{incidents.length} {incidents.length === 1 ? 'incident' : 'incidents'}</span>
            )}
          </div>
          {loading && <p className="list-feedback" role="status">Loading your incidents…</p>}
          {listError && (
            <div className="list-feedback">
              <p role="alert" className="error">{listError}</p>
              <button type="button" className="button button-secondary" onClick={retryList}>Retry</button>
            </div>
          )}
          {!loading && !listError && incidents.length === 0 && (
            <div className="empty-state">
              <span className="icon-tile"><ClipboardList size={24} /></span>
              <h3>No incidents yet</h3>
              <p>Use the form to report your first incident.</p>
            </div>
          )}
          {incidents.length > 0 && (
            <ul className="incident-items">
              {incidents.map(incident => (
                <li key={incident._id}>
                  <div className="incident-title-row">
                    <h3>{incident.title}</h3>
                    <span className={`badge ${incident.status}`}>{statusLabels[incident.status]}</span>
                  </div>
                  <p className="incident-description">{incident.description}</p>
                  <div className="incident-meta">
                    <span className={`severity ${incident.severity}`}>{severityLabels[incident.severity]} severity</span>
                    <time dateTime={incident.createdAt}>{dateFormat.format(new Date(incident.createdAt))}</time>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
