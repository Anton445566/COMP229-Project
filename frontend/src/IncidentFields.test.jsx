// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import IncidentFields, { readIncidentFields } from './IncidentFields.jsx';

afterEach(cleanup);

describe('IncidentFields', () => {
  it('uses medium severity and leaves status to the API for a new incident', () => {
    render(<form aria-label="Incident"><IncidentFields /></form>);

    expect(screen.getByLabelText('Title').value).toBe('');
    expect(screen.getByLabelText('Severity').value).toBe('medium');
    expect(screen.queryByLabelText('Status')).toBeNull();
  });

  it('fills existing values and submits the selected status for an edit', () => {
    const incident = {
      title: 'Scanner offline',
      description: 'The intake scanner cannot connect.',
      severity: 'high',
      status: 'open'
    };
    render(<form aria-label="Incident"><IncidentFields incident={incident} /></form>);

    expect(screen.getByLabelText('Title').value).toBe(incident.title);
    expect(screen.getByLabelText('Description').value).toBe(incident.description);
    expect(screen.getByLabelText('Severity').value).toBe('high');
    const status = screen.getByLabelText('Status');
    expect(status.value).toBe('open');
    status.value = 'resolved';

    expect(readIncidentFields(new FormData(screen.getByRole('form', { name: 'Incident' })))).toEqual({
      ...incident, status: 'resolved'
    });
  });
});
