export const severityLabels = { low: 'Low', medium: 'Medium', high: 'High', critical: 'Critical' };
export const statusLabels = { open: 'Open', in_progress: 'In progress', resolved: 'Resolved', closed: 'Closed' };
export const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });

export function readIncidentFields(form) {
  const fields = {
    title: form.get('title').trim(),
    description: form.get('description').trim(),
    severity: form.get('severity')
  };
  if (form.has('status')) fields.status = form.get('status');
  return fields;
}

export default function IncidentFields({ incident }) {
  return (
    <>
      <label>Title
        <input name="title" defaultValue={incident?.title} maxLength={150} placeholder="e.g. Intake scanner offline" required />
      </label>
      <label>Description
        <textarea name="description" defaultValue={incident?.description} maxLength={4000} rows={4} placeholder="What happened?" required />
      </label>
      <label>Severity
        <select name="severity" defaultValue={incident?.severity ?? 'medium'}>
          {Object.entries(severityLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      {incident && (
        <label>Status
          <select name="status" defaultValue={incident.status}>
            {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      )}
    </>
  );
}
