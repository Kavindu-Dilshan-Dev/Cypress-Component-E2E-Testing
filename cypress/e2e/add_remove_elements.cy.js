/// <reference types="cypress" />

// E2E spec for the "Add / Remove Elements" page.
// baseUrl (https://the-internet.herokuapp.com) is configured in cypress.config.js,
// so we use the relative path '/add_remove_elements/'.
describe('Add / Remove Elements', () => {
  // Visit the page fresh before every test so each behavior starts from a clean state.
  beforeEach(() => {
    cy.visit('/add_remove_elements/');
  });

  // Helper: click the Add Element button. Re-queries the DOM on every call so we
  // never re-use a stale/detached subject (avoids flaky chained .click().click()).
  const clickAdd = () => cy.contains('button', 'Add Element').click();

  it('renders the page with an Add Element button and no delete buttons initially', () => {
    // The "Add Element" button lives inside div.example and is a real <button>.
    cy.contains('button', 'Add Element')
      .should('be.visible')
      .and('not.be.disabled');

    // The example container that holds the controls should exist.
    cy.get('div.example').should('exist');

    // No dynamically added delete buttons exist before any clicks.
    cy.get('.added-manually').should('have.length', 0);
  });

  it('adds one delete button when "Add Element" is clicked once', () => {
    // A single click should append exactly one button.added-manually.
    clickAdd();

    // The new button should exist, be visible, and carry the expected "Delete" text.
    cy.get('.added-manually')
      .should('have.length', 1)
      .and('be.visible')
      .and('have.text', 'Delete');
  });

  it('adds three delete buttons when "Add Element" is clicked three times', () => {
    // Click the Add Element button three separate times, re-querying each time.
    clickAdd();
    clickAdd();
    clickAdd();

    // Exactly three delete buttons should now be present.
    cy.get('.added-manually').should('have.length', 3);

    // Every added button should be visible and labeled "Delete".
    // NOTE: assert per-element via .each — calling have.text on the whole set
    // would concatenate to "DeleteDeleteDelete" and fail.
    cy.get('.added-manually').each(($btn) => {
      cy.wrap($btn).should('be.visible').and('have.text', 'Delete');
    });
  });

  it('removes one delete button, dropping the count from 3 to 2', () => {
    // Arrange: add three delete buttons first.
    clickAdd();
    clickAdd();
    clickAdd();
    cy.get('.added-manually').should('have.length', 3);

    // Act: click the first delete button to remove it.
    cy.get('.added-manually').first().click();

    // Assert: the count retries down to 2 and a remaining delete button is intact.
    cy.get('.added-manually').should('have.length', 2);
    cy.get('.added-manually').first().should('be.visible').and('have.text', 'Delete');
  });

  it('removes all delete buttons one by one back to an empty state', () => {
    // Arrange: add three delete buttons.
    clickAdd();
    clickAdd();
    clickAdd();
    cy.get('.added-manually').should('have.length', 3);

    // Act + Assert: delete each remaining button, verifying the count decreases each time.
    cy.get('.added-manually').first().click();
    cy.get('.added-manually').should('have.length', 2);

    cy.get('.added-manually').first().click();
    cy.get('.added-manually').should('have.length', 1);

    cy.get('.added-manually').first().click();
    cy.get('.added-manually').should('have.length', 0);

    // The Add Element button should still be present and usable afterward.
    cy.contains('button', 'Add Element').should('be.visible').and('not.be.disabled');
  });
});
