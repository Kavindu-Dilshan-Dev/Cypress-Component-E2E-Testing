/// <reference types="cypress" />

// Suite covering "The Internet" Dynamic Loading examples.
// Both examples expose a "Start" button (a <button> inside div#start) that
// triggers an asynchronous loading indicator. The difference between them is
// WHEN #finish exists in the DOM:
//   - Example 1 (/dynamic_loading/1): #finish is already in the DOM but hidden
//     (style="display:none"), then revealed after loading completes.
//   - Example 2 (/dynamic_loading/2): #finish is NOT in the DOM at all and is
//     injected only after loading completes.
//
// In both cases we lean entirely on Cypress's built-in retry-ability instead of
// fixed cy.wait(ms) calls, so the tests stay deterministic and fast.
//
// NOTE: We deliberately do NOT assert that the #loading spinner "is visible"
// mid-flight. On the real site the spinner appears and disappears very quickly,
// and it is injected/hidden by inline JS on page load. Asserting its transient
// visibility is a classic race condition that flakes. Instead we assert only the
// authoritative end state (#finish becomes visible and contains "Hello World!"),
// which Cypress polls for via retry-ability.

describe('Dynamic Loading - Example 1 (element hidden then revealed)', () => {
  // baseUrl is set in cypress.config.js, so we use a relative path here.
  beforeEach(() => {
    cy.visit('/dynamic_loading/1');
  });

  it('shows the Start button and keeps the result hidden before interaction', () => {
    // The trigger lives inside div#start and should be actionable on load.
    cy.get('#start button')
      .should('be.visible')
      .and('contain', 'Start');

    // #finish exists in the DOM for Example 1, but must not be visible yet
    // (it is rendered with style="display:none").
    cy.get('#finish').should('exist').and('not.be.visible');
  });

  it('reveals "Hello World!" after the loading indicator finishes', () => {
    // Kick off the asynchronous reveal.
    cy.get('#start button').click();

    // Retry-able assertion: Cypress polls #finish until it becomes visible
    // (up to the provided timeout) without any hard-coded sleep.
    cy.get('#finish', { timeout: 10000 })
      .should('be.visible')
      .and('contain', 'Hello World!');

    // The revealed text lives in an <h4> inside #finish.
    cy.get('#finish h4')
      .should('be.visible')
      .and('contain', 'Hello World!');
  });
});

describe('Dynamic Loading - Example 2 (element rendered after the wait)', () => {
  beforeEach(() => {
    cy.visit('/dynamic_loading/2');
  });

  it('shows the Start button and has no result element rendered yet', () => {
    // Same Start trigger as Example 1.
    cy.get('#start button')
      .should('be.visible')
      .and('contain', 'Start');

    // Key difference: #finish is NOT in the DOM until loading completes.
    cy.get('#finish').should('not.exist');
  });

  it('renders "Hello World!" into the DOM after the loading indicator finishes', () => {
    // Trigger the asynchronous render.
    cy.get('#start button').click();

    // Retry-able assertion: Cypress retries get() until #finish is both
    // injected into the DOM and visible. This demonstrates that the same
    // assertion works whether the element is revealed (Ex.1) or created (Ex.2).
    cy.get('#finish', { timeout: 10000 })
      .should('be.visible')
      .and('contain', 'Hello World!');

    // Confirm the message text resolves precisely in the freshly injected <h4>.
    cy.get('#finish h4')
      .should('be.visible')
      .and('contain', 'Hello World!');
  });
});
