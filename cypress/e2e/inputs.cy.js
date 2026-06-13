/// <reference types="cypress" />

// E2E spec for the "Inputs" page (/inputs) on the-internet.herokuapp.com.
// The page contains a single numeric input rendered inside div.example with no id.
// baseUrl is configured in cypress.config.js, so we use the relative path '/inputs'.

describe('Inputs page (/inputs)', () => {
  // Authoritative selector for the lone number field on the page.
  const NUMBER_INPUT = 'input[type="number"]';

  // Land on a fresh page before every test so each behavior starts from a clean state.
  beforeEach(() => {
    cy.visit('/inputs');
  });

  // Sanity check that the expected DOM is present before exercising behaviors.
  it('renders a single, empty number input inside the example container', () => {
    // Exactly one numeric input should exist on the page.
    cy.get(NUMBER_INPUT).should('have.length', 1);

    cy.get(NUMBER_INPUT)
      // It is visible and ready for interaction.
      .should('be.visible')
      .and('not.be.disabled')
      // Confirm the type attribute matches our authoritative selector.
      .and('have.attr', 'type', 'number')
      // It lives inside div.example (no id on the input itself).
      .and('not.have.attr', 'id');

    // The input lives within the page's example wrapper.
    cy.get('div.example').find(NUMBER_INPUT).should('exist');

    // The field starts out empty.
    cy.get(NUMBER_INPUT).should('have.value', '');
  });

  it('accepts a positive integer "42"', () => {
    cy.get(NUMBER_INPUT)
      .type('42')
      // The DOM value reflects exactly what was typed.
      .should('have.value', '42');

    // The element's value property (read via .val()) is the string '42'.
    cy.get(NUMBER_INPUT)
      .invoke('val')
      .should('eq', '42');
  });

  it('accepts a negative integer "-15" after clearing', () => {
    cy.get(NUMBER_INPUT)
      // First put something in so we can prove clear() works.
      .type('99')
      .should('have.value', '99')
      // Clear it back to empty.
      .clear()
      .should('have.value', '')
      // Then enter a negative value.
      .type('-15')
      .should('have.value', '-15');
  });

  it('accepts a decimal value "3.14" after clearing', () => {
    cy.get(NUMBER_INPUT)
      .type('100')
      .should('have.value', '100')
      .clear()
      .should('have.value', '')
      // Decimal point is preserved by the number input.
      .type('3.14')
      .should('have.value', '3.14');

    // Confirm the displayed value contains the decimal separator.
    cy.get(NUMBER_INPUT).invoke('val').should('include', '.');
  });

  it('increments the value when {upArrow} is pressed', () => {
    cy.get(NUMBER_INPUT)
      // Seed a known starting number.
      .type('42')
      .should('have.value', '42')
      // The browser's native number stepper bumps the value by 1.
      .type('{upArrow}')
      .should('have.value', '43')
      // A second up arrow continues the increment.
      .type('{upArrow}')
      .should('have.value', '44');
  });

  it('decrements the value when {downArrow} is pressed', () => {
    cy.get(NUMBER_INPUT)
      // Seed a known starting number.
      .type('42')
      .should('have.value', '42')
      // The down arrow steps the value down by 1.
      .type('{downArrow}')
      .should('have.value', '41');
  });
});
