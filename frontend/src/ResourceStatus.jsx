export default function ResourceStatus({ error, retry, loading = 'Loading…' }) {
  if (!error) return <p role="status" className="muted">{loading}</p>;

  return (
    <div className="resource-error">
      <p role="alert" className="error">{error}</p>
      <button type="button" className="button button-secondary" onClick={retry}>Retry</button>
    </div>
  );
}
