/// <reference types="cypress" />

// E2E suite for the "Form Authentication" page (/login) on the-internet.herokuapp.com.
// baseUrl is configured in cypress.config.js, so all cy.visit calls use relative paths.
describe('Form Authentication (/login)', () => {
  // Reusable credentials for the happy path.
  const validUsername = 'tomsmith';
  const validPassword = 'SuperSecretPassword!';

  // Land on the login page before every test so each behavior starts from a clean state.
  beforeEach(() => {
    cy.visit('/login');
  });

  it('renders the login form with its expected fields and submit button', () => {
    // The username/password inputs and the submit button should all be present and usable.
    cy.get('input#username').should('be.visible').and('have.value', '');
    cy.get('input#password').should('be.visible').and('have.value', '');
    cy.get('button[type="submit"]')
      .should('be.visible')
      .and('contain', 'Login'); // button text includes an icon, so use contain
  });

  it('logs in successfully with valid credentials and lands on the secure area', () => {
    // Submit valid credentials.
    cy.get('input#username').type(validUsername);
    cy.get('input#password').type(validPassword);
    cy.get('button[type="submit"]').click();

    // Should be redirected to /secure.
    cy.url().should('include', '/secure');

    // Success flash is shown (use contain because of the close "×" icon + whitespace).
    cy.get('div#flash.success')
      .should('be.visible')
      .and('contain', 'You logged into a secure area!');

    // Secure-area heading is rendered.
    cy.get('h2').should('contain', 'Secure Area');

    // The logout link should be visible and point to /logout.
    cy.get('a.button[href="/logout"]')
      .should('be.visible')
      .and('contain', 'Logout');
  });

  it('logs out from the secure area and returns to the login page', () => {
    // First log in to reach the secure area.
    cy.get('input#username').type(validUsername);
    cy.get('input#password').type(validPassword);
    cy.get('button[type="submit"]').click();

    // Confirm we are on the secure page before logging out.
    cy.url().should('include', '/secure');
    cy.get('a.button[href="/logout"]').should('be.visible').click();

    // After logout we should be back on /login.
    cy.url().should('include', '/login');

    // The logout success flash confirms the session ended.
    cy.get('div#flash.success')
      .should('be.visible')
      .and('contain', 'You logged out of the secure area!');

    // The login form should be available again for a fresh login.
    cy.get('input#username').should('be.visible').and('have.value', '');
    cy.get('button[type="submit"]').should('contain', 'Login');
  });

  it('shows a username error when the username is invalid', () => {
    // Submit a clearly invalid username/password pair.
    cy.get('input#username').type('wrong');
    cy.get('input#password').type('wrong');
    cy.get('button[type="submit"]').click();

    // We should remain on the login page (no redirect to /secure).
    cy.url().should('include', '/login');
    cy.url().should('not.include', '/secure');

    // Error flash reports the invalid username.
    cy.get('div#flash.error')
      .should('be.visible')
      .and('contain', 'Your username is invalid!');

    // No logout link should exist since the login failed.
    cy.get('a.button[href="/logout"]').should('not.exist');
  });

  it('shows a password error when the username is valid but the password is wrong', () => {
    // Valid username paired with an incorrect password.
    cy.get('input#username').type(validUsername);
    cy.get('input#password').type('wrong');
    cy.get('button[type="submit"]').click();

    // Still on /login, not redirected to the secure area.
    cy.url().should('include', '/login');
    cy.url().should('not.include', '/secure');

    // Error flash reports the invalid password.
    cy.get('div#flash.error')
      .should('be.visible')
      .and('contain', 'Your password is invalid!');

    // The secure-area heading must not appear on a failed login.
    cy.get('h2').should('not.contain', 'Secure Area');
  });
});
