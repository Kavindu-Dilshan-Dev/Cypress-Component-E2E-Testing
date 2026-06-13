// Custom Cypress commands shared by E2E and component tests.

// Logs into the-internet.herokuapp.com Form Authentication page.
Cypress.Commands.add('loginToTheInternet', (username = 'tomsmith', password = 'SuperSecretPassword!') => {
  cy.visit('/login')
  cy.get('#username').clear().type(username)
  cy.get('#password').clear().type(password)
  cy.get('button[type="submit"]').click()
})
