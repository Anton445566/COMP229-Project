import { useId, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';

export default function DeleteButton({ action, description, onDelete }) {
  const dialog = useRef(null);
  const titleId = useId();
  const descriptionId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function open() {
    setError('');
    dialog.current.showModal();
  }

  async function confirm() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await onDelete();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button className="button button-danger-outline" type="button" onClick={open}>
        <Trash2 size={16} /> {action}
      </button>
      <dialog className="confirm-dialog" ref={dialog} aria-labelledby={titleId} aria-describedby={descriptionId}
        onCancel={event => { if (busy) event.preventDefault(); }}>
        <h2 id={titleId}>{action}?</h2>
        <p id={descriptionId}>{description}</p>
        {error && <p role="alert" className="error">{error}</p>}
        <div className="actions">
          <button className="button button-secondary" type="button" disabled={busy} autoFocus onClick={() => dialog.current.close()}>
            Cancel
          </button>
          <button className="button button-danger" type="button" disabled={busy} onClick={confirm}>
            {busy ? 'Deleting…' : action}
          </button>
        </div>
      </dialog>
    </>
  );
}
