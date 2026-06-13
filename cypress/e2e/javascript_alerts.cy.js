/// <reference types="cypress" />

// E2E spec for the "JavaScript Alerts" page on the-internet.herokuapp.com.
// baseUrl is configured in cypress.config.js, so we use relative paths in cy.visit.
describe('JavaScript Alerts (/javascript_alerts)', () => {
  // Re-visit the page before each test so every behavior starts from a clean DOM.
  beforeEach(() => {
    cy.visit('/javascript_alerts');
  });

  // Sanity check: confirm the page and its three trigger buttons render as expected.
  it('renders the heading, three buttons, and an empty result paragraph', () => {
    cy.get('h3').should('have.text', 'JavaScript Alerts');

    // All three buttons should be visible and enabled.
    cy.contains('button', 'Click for JS Alert').should('be.visible').and('be.enabled');
    cy.contains('button', 'Click for JS Confirm').should('be.visible').and('be.enabled');
    cy.contains('button', 'Click for JS Prompt').should('be.visible').and('be.enabled');

    // The result paragraph exists but has no message yet.
    cy.get('p#result').should('exist').and('have.text', '');
  });

  // JS Alert: stub window:alert, capture its text, then assert the result message.
  it('handles a JS Alert and reports a successful click', () => {
    // Cypress auto-accepts alerts; we listen to capture and assert the alert text.
    const onAlert = cy.stub().as('alertStub');
    cy.on('window:alert', onAlert);

    cy.contains('button', 'Click for JS Alert').click();

    // The alert text must match exactly what the page raises.
    cy.get('@alertStub')
      .should('have.been.calledOnce')
      .and('have.been.calledWith', 'I am a JS Alert');

    // The page records the interaction in #result.
    cy.get('p#result').should('contain.text', 'You successfully clicked an alert');
  });

  // JS Confirm (Accept): returning true from the handler is equivalent to clicking "Ok".
  it('handles a JS Confirm that is accepted (Ok)', () => {
    const onConfirm = cy.stub().as('confirmStub').returns(true);
    cy.on('window:confirm', onConfirm);

    cy.contains('button', 'Click for JS Confirm').click();

    // Confirm dialog fired with the expected prompt text.
    cy.get('@confirmStub')
      .should('have.been.calledOnce')
      .and('have.been.calledWith', 'I am a JS Confirm');

    // Accepting the confirm reports "Ok".
    cy.get('p#result').should('contain.text', 'You clicked: Ok');
  });

  // JS Confirm (Dismiss): returning false from the handler is equivalent to clicking "Cancel".
  it('handles a JS Confirm that is dismissed (Cancel)', () => {
    const onConfirm = cy.stub().as('confirmStub').returns(false);
    cy.on('window:confirm', onConfirm);

    cy.contains('button', 'Click for JS Confirm').click();

    // Confirm dialog still fires regardless of the return value.
    cy.get('@confirmStub').should('have.been.calledOnce');

    // Dismissing the confirm reports "Cancel".
    cy.get('p#result').should('contain.text', 'You clicked: Cancel');
  });

  // JS Prompt: stub window.prompt to return a fixed value and assert it is echoed back.
  it('handles a JS Prompt by entering text', () => {
    // Stub prompt on the page's window so it returns our value without manual input.
    cy.window().then((win) => {
      cy.stub(win, 'prompt').as('promptStub').returns('Cypress');
    });

    cy.contains('button', 'Click for JS Prompt').click();

    // The prompt was invoked exactly once.
    cy.get('@promptStub').should('have.been.calledOnce');

    // The entered value is reflected in the result message.
    cy.get('p#result').should('contain.text', 'You entered: Cypress');
  });

  // JS Prompt (cancelled): the page logs the prompt return value unconditionally,
  // so a null return (Cancel) is echoed as the string "null".
  it('handles a JS Prompt that is cancelled (null)', () => {
    // Returning null simulates the user pressing Cancel on the prompt.
    cy.window().then((win) => {
      cy.stub(win, 'prompt').as('promptStub').returns(null);
    });

    cy.contains('button', 'Click for JS Prompt').click();

    cy.get('@promptStub').should('have.been.calledOnce');

    // A cancelled prompt yields a null entry in the result text.
    cy.get('p#result').should('contain.text', 'You entered: null');
  });
});
