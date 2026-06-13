/// <reference types="cypress" />

// E2E spec for the "Status Codes" page on the-internet.herokuapp.com
// baseUrl is configured in cypress.config.js, so all paths are relative.
describe('Status Codes', () => {
  // The landing page that lists the four status-code links.
  describe('Landing page (/status_codes)', () => {
    beforeEach(() => {
      // Load the status codes index before each landing-page test.
      cy.visit('/status_codes');
    });

    it('renders the heading and the four status-code links', () => {
      // Page heading should clearly identify the page (scoped to the example block).
      cy.get('.example h3').should('have.text', 'Status Codes');

      // Intro paragraph references HTTP status codes.
      cy.get('.example p').first().should('contain.text', 'status code');

      // Each expected code is rendered as an anchor pointing at its sub-path.
      // NOTE: the real markup uses RELATIVE hrefs (e.g. "status_codes/200"),
      // with no leading slash.
      ['200', '301', '404', '500'].forEach((code) => {
        cy.contains('a', code)
          .should('be.visible')
          .and('have.attr', 'href', `status_codes/${code}`);
      });

      // Sanity check: exactly four status-code links exist in the example block.
      cy.get('.example ul li a').should('have.length', 4);
    });
  });

  // UI navigation test: clicking the 404 link should land on the 404 destination page.
  describe('UI navigation to a status-code page', () => {
    it('navigates to the 404 page and shows the matching body text', () => {
      cy.visit('/status_codes');

      // Click the link whose anchor text is exactly "404".
      cy.contains('a', '404').click();

      // URL should now reflect the 404 sub-path.
      cy.location('pathname').should('eq', '/status_codes/404');

      // The destination body explains which status code was returned, e.g.
      // "This page returned a 404 status code."
      cy.get('.example')
        .should('contain.text', '404')
        .and('contain.text', 'status code');

      // A "here" anchor links back to the index page.
      cy.contains('.example a', 'here')
        .should('be.visible')
        .and('have.attr', 'href', '/status_codes');
    });
  });

  // HTTP-level assertions via cy.request. failOnStatusCode:false lets us read
  // the raw status code for non-2xx responses without failing the test.
  describe('HTTP status assertions (cy.request)', () => {
    it('returns 200 for the 200 page', () => {
      cy.request({ url: '/status_codes/200', failOnStatusCode: false }).then((res) => {
        // Status should be exactly 200 and the body should describe it.
        expect(res.status).to.eq(200);
        expect(res.body).to.include('200');
        expect(res.body).to.include('status code');
      });
    });

    it('returns 404 for the 404 page', () => {
      cy.request({ url: '/status_codes/404', failOnStatusCode: false }).then((res) => {
        // failOnStatusCode:false keeps Cypress from failing on the 404 itself.
        expect(res.status).to.eq(404);
        expect(res.body).to.include('404');
        expect(res.body).to.include('status code');
      });
    });

    it('returns 500 for the 500 page', () => {
      cy.request({ url: '/status_codes/500', failOnStatusCode: false }).then((res) => {
        // 500 is a server-error response but should still carry the explanatory body.
        expect(res.status).to.eq(500);
        expect(res.body).to.include('500');
        expect(res.body).to.include('status code');
      });
    });

    it('returns 301 for the 301 page', () => {
      // The real /status_codes/301 endpoint responds with a 301 status and
      // serves its own body directly (it sends NO Location header), so
      // cy.request does NOT auto-follow to a 200. We therefore assert the raw
      // 301 status and verify the explanatory body. failOnStatusCode:false is
      // required so the 3xx response does not fail the command.
      cy.request({ url: '/status_codes/301', failOnStatusCode: false }).then((res) => {
        expect(res.status).to.eq(301);
        expect(res.body).to.include('301');
        expect(res.body).to.include('status code');
      });
    });
  });
});
