/// <reference types="cypress" />

// E2E spec for the "Key Presses" page on the-internet.herokuapp.com.
// baseUrl (https://the-internet.herokuapp.com) is configured in cypress.config.js,
// so all cy.visit calls use the relative path '/key_presses'.
//
// Authoritative page facts (verified against the live site):
//   - The input is:  <input id='target' type='text'>  ->  selector input#target
//   - The result is: <p id='result' style='color:green'></p>  -> EMPTY on page load.
//   - The page binds $(document).keydown(...) reading event.which against a
//     keyboardMap, then sets #result to 'You entered: ' + <KEYNAME>
//     (e.g. which 13 -> ENTER, 37 -> LEFT, 65 -> A).
//   - #target is NOT inside a <form>, so there is no implicit submit/reload.
//   - For the Enter key we dispatch the keydown the handler listens for via
//     .trigger (which lets us set event.which reliably); .type('{enter}') does
//     not surface as the expected which=13 keydown to the document handler.
describe('Key Presses (/key_presses)', () => {
  // Visit the page fresh before every test so each behavior starts from a clean state.
  beforeEach(() => {
    cy.visit('/key_presses');
  });

  // Sanity check: confirm the core page elements are present and in the expected initial state.
  it('renders the target input and an empty result paragraph', () => {
    // The input we type into should be visible and ready to receive keystrokes.
    cy.get('input#target').should('be.visible').and('have.value', '');
    // The result paragraph exists but is empty until a key is pressed.
    // Use chai-jquery's `contain` (substring text match) negated with `not`;
    // `not.contain.text` is not a reliable chai-jquery chainer.
    cy.get('p#result').should('exist').and('not.contain', 'You entered:');
  });

  // Pressing Enter should be reported as the ENTER key.
  it('reports ENTER when pressing the Enter key', () => {
    // Dispatch the keydown the page handler reads (event.which === 13). Using
    // .trigger on #target bubbles to the document-level jQuery handler.
    cy.get('input#target')
      .focus()
      .trigger('keydown', { which: 13, keyCode: 13, key: 'Enter', code: 'Enter' });
    // Retry-able assertion on the result text.
    cy.get('p#result').should('contain', 'You entered: ENTER');
  });

  // Pressing the Left Arrow should be reported as the LEFT key.
  it('reports LEFT when pressing the Left Arrow key', () => {
    // Type a single key (left arrow) into the target field.
    cy.get('input#target').type('{leftArrow}');
    // Confirm the result text reflects the LEFT key.
    cy.get('p#result').should('contain', 'You entered: LEFT');
  });

  // Typing a letter should be reported as the uppercase form of that letter.
  it('reports the uppercase letter when typing a character key', () => {
    // Type a single lowercase letter into the target field.
    cy.get('input#target').type('a');
    // The page reports the key name in uppercase, so we expect "A".
    cy.get('p#result').should('contain', 'You entered: A');
  });

  // Each new key press should report the most recent key, replacing the prior one.
  // No form/reload is involved, so all three presses run in a single page session.
  it('reports the most recent key, one key at a time', () => {
    // First press: a letter is reported in uppercase.
    cy.get('input#target').type('b');
    cy.get('p#result')
      .should('contain', 'You entered: B')
      .and('not.contain', 'You entered: A');

    // Second press: Enter replaces the prior result.
    cy.get('input#target')
      .focus()
      .trigger('keydown', { which: 13, keyCode: 13, key: 'Enter', code: 'Enter' });
    cy.get('p#result')
      .should('contain', 'You entered: ENTER')
      .and('not.contain', 'You entered: B');

    // Third press: an arrow key, again reported on its own.
    cy.get('input#target').type('{leftArrow}');
    cy.get('p#result')
      .should('contain', 'You entered: LEFT')
      .and('not.contain', 'You entered: ENTER');
  });
});
