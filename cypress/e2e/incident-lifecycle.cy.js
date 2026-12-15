describe('Incident lifecycle', () => {
  let account;

  beforeEach(() => {
    const run = crypto.randomUUID();
    const email = `cypress-${run}@example.test`;
    const password = crypto.randomUUID();
    cy.request({
      method: 'POST', url: '/api/users/signup', log: false,
      body: { name: 'Cypress Demo Reporter', email, password }
    }).then(({ status, body }) => {
      expect(status).to.equal(201);
      account = { id: body.user._id, email, password };
    });
  });

  afterEach(() => {
    if (!account) return;
    const { id, email, password } = account;
    account = undefined;
    cy.request({
      method: 'POST', url: '/api/users/signin', log: false, body: { email, password }
    }).then(({ body }) => {
      const headers = { Authorization: `Bearer ${body.token}` };
      cy.request({ url: '/api/incidents', headers, log: false }).then(({ body: { incidents } }) => {
        cy.wrap(incidents, { log: false }).each(incident => {
          cy.request({ method: 'DELETE', url: `/api/incidents/${incident._id}`, headers, log: false });
        });
      });
      cy.request({ method: 'DELETE', url: `/api/users/${id}`, headers, log: false })
        .its('status', { log: false }).should('eq', 204);
    });
  });

  it('signs in and creates, views, resolves, and deletes a real incident', () => {
    const title = 'Intake scanner offline';
    const description = 'The intake scanner cannot connect to the workstation.';
    cy.visit('/');
    cy.contains('a', 'Sign in to report an incident').click();
    cy.get('input[name=email]').type(account.email, { log: false });
    cy.get('input[name=password]').type(account.password, { log: false });
    cy.get('form').contains('button', 'Sign in').click();
    cy.location('pathname').should('eq', '/incidents');
    cy.contains('h3', 'No incidents yet').should('be.visible');

    cy.get('input[name=title]').type(title);
    cy.get('textarea[name=description]').type(description);
    cy.get('select[name=severity]').select('high');
    cy.contains('button', 'Create incident').click();
    cy.contains('[role=status]', `Incident created: ${title}`).should('be.visible');

    cy.contains('a', title).click();
    cy.location('pathname').should('match', /^\/incidents\/[a-f\d]{24}$/).as('incidentPath', { type: 'static' });
    cy.contains('h1', title).should('be.visible');
    cy.contains('dd', description).should('be.visible');
    cy.contains('.badge', /^Open$/).should('be.visible');

    cy.contains('button', 'Edit incident').click();
    cy.get('select[name=status]').select('resolved');
    cy.contains('button', 'Save changes').click();
    cy.contains('[role=status]', 'Incident updated.').should('be.visible');
    cy.reload();
    cy.contains('.badge', /^Resolved$/).should('be.visible');

    cy.contains('button', 'Delete incident').click();
    cy.get('dialog[open]').contains('button', 'Delete incident').click();
    cy.location('pathname').should('eq', '/incidents');
    cy.contains('[role=status]', `Incident deleted: ${title}`).should('be.visible');
    cy.contains('h3', 'No incidents yet').should('be.visible');

    cy.get('@incidentPath').then(path => cy.visit(path));
    cy.contains('[role=alert]', 'Incident not found.').should('be.visible');
    cy.contains('a', 'Back to incidents').click();
    cy.contains('h3', 'No incidents yet').should('be.visible');
    cy.screenshot('incident-lifecycle', { capture: 'runner' });
  });
});
