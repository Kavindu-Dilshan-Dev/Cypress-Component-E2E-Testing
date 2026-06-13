/// <reference types="cypress" />

// E2E spec for the Checkboxes page on the-internet.herokuapp.com.
// baseUrl is configured in cypress.config.js, so all visits use relative paths.
describe('Checkboxes page (/checkboxes)', () => {
  // Navigate to the checkboxes page before each test for a clean, isolated state.
  beforeEach(() => {
    cy.visit('/checkboxes');
  });

  it('renders the checkbox form with exactly two checkboxes', () => {
    // The form container should exist and be visible.
    cy.get('form#checkboxes').should('be.visible');

    // There must be exactly two checkbox inputs inside the form.
    cy.get('#checkboxes input[type="checkbox"]')
      .should('have.length', 2)
      .and('be.visible');
  });

  it('has the expected initial checked states on load', () => {
    // Grab both checkboxes and alias them for clarity.
    cy.get('#checkboxes input[type="checkbox"]').as('boxes');

    // The first checkbox starts UNCHECKED.
    cy.get('@boxes').eq(0).should('not.be.checked');

    // The second checkbox starts CHECKED.
    cy.get('@boxes').eq(1).should('be.checked');
  });

  it('checks the first checkbox and unchecks the second', () => {
    cy.get('#checkboxes input[type="checkbox"]').as('boxes');

    // Confirm the starting state before mutating it.
    cy.get('@boxes').eq(0).should('not.be.checked');
    cy.get('@boxes').eq(1).should('be.checked');

    // Toggle the first checkbox ON.
    cy.get('@boxes').eq(0).check().should('be.checked');

    // Toggle the second checkbox OFF.
    cy.get('@boxes').eq(1).uncheck().should('not.be.checked');

    // Re-assert the final combined state to ensure both changes persisted.
    cy.get('@boxes').eq(0).should('be.checked');
    cy.get('@boxes').eq(1).should('not.be.checked');
  });

  it('supports independently toggling each checkbox back to its original state', () => {
    cy.get('#checkboxes input[type="checkbox"]').as('boxes');

    // Check the first, then uncheck it again -> back to unchecked.
    cy.get('@boxes').eq(0).check().should('be.checked');
    cy.get('@boxes').eq(0).uncheck().should('not.be.checked');

    // Uncheck the second, then check it again -> back to checked.
    cy.get('@boxes').eq(1).uncheck().should('not.be.checked');
    cy.get('@boxes').eq(1).check().should('be.checked');
  });
});
