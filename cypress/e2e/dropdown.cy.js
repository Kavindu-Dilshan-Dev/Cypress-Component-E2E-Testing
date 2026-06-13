/// <reference types="cypress" />

// E2E spec for the Dropdown page (https://the-internet.herokuapp.com/dropdown)
// baseUrl is configured in cypress.config.js, so a relative path is used in cy.visit.
describe('Dropdown page (/dropdown)', () => {
  // Navigate to the dropdown page before every test for a clean, isolated state.
  beforeEach(() => {
    cy.visit('/dropdown');
  });

  // Verify the page and the select control render as expected on load.
  it('renders the dropdown control and its options', () => {
    // Page heading confirms we are on the correct page.
    cy.get('h3').should('have.text', 'Dropdown List');

    // The select element exists and is visible/enabled for interaction.
    cy.get('#dropdown')
      .should('exist')
      .and('be.visible')
      .and('be.enabled');

    // There should be exactly three <option> elements (placeholder + 2 real options).
    cy.get('#dropdown option').should('have.length', 3);

    // The placeholder option is disabled, while the two real options are selectable.
    cy.get('#dropdown option[value=""]')
      .should('have.text', 'Please select an option')
      .and('be.disabled');
    cy.get('#dropdown option[value="1"]')
      .should('have.text', 'Option 1')
      .and('not.be.disabled');
    cy.get('#dropdown option[value="2"]')
      .should('have.text', 'Option 2')
      .and('not.be.disabled');
  });

  // Assert that no real option is chosen on load. The placeholder is marked
  // `disabled selected`, but Chromium will not keep a *disabled* option as the
  // active selection, so neither "Option 1" nor "Option 2" is selected and the
  // control reports no value yet.
  it('has no real option selected by default', () => {
    // The disabled placeholder is the first option and shows the prompt text.
    cy.get('#dropdown option')
      .first()
      .should('have.text', 'Please select an option')
      .and('be.disabled');

    // Neither real option is selected out of the box.
    cy.get('#dropdown option[value="1"]').should('not.be.selected');
    cy.get('#dropdown option[value="2"]').should('not.be.selected');
  });

  // Selecting "Option 1" should set the value to "1".
  it('selects Option 1 and reflects value "1"', () => {
    // Select by visible text, then assert the resulting value.
    cy.get('#dropdown')
      .select('Option 1')
      .should('have.value', '1');

    // The selected option also reports the correct text and value.
    cy.get('#dropdown option:selected')
      .should('have.text', 'Option 1')
      .and('have.value', '1');
  });

  // Selecting "Option 2" should set the value to "2" and mark that option as selected.
  it('selects Option 2 and reflects value "2" with the option selected', () => {
    // Choose Option 2 by its visible text and confirm the value updates.
    cy.get('#dropdown')
      .select('Option 2')
      .should('have.value', '2');

    // The Option 2 element is now the selected one (text and value verified).
    cy.get('#dropdown option:selected')
      .should('have.text', 'Option 2')
      .and('have.value', '2');

    // Explicitly confirm the Option 2 node carries the :selected state
    // and that Option 1 does not.
    cy.get('#dropdown option[value="2"]').should('be.selected');
    cy.get('#dropdown option[value="1"]').should('not.be.selected');
  });

  // Confirm the control can switch selections back and forth (state is retry-able).
  it('switches the selection between options', () => {
    // Start with Option 1.
    cy.get('#dropdown').select('Option 1').should('have.value', '1');
    cy.get('#dropdown option[value="1"]').should('be.selected');

    // Switch to Option 2 and verify the previous selection is cleared.
    cy.get('#dropdown').select('Option 2').should('have.value', '2');
    cy.get('#dropdown option[value="2"]').should('be.selected');
    cy.get('#dropdown option[value="1"]').should('not.be.selected');
  });
});
