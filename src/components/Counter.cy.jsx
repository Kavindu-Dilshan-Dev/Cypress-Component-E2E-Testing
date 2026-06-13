import Counter from './Counter.jsx'

describe('<Counter /> component', () => {
  it('renders the initial value', () => {
    cy.mount(<Counter initial={5} />)
    cy.get('[data-cy="count"]').should('have.text', '5')
  })

  it('increments and decrements by the step', () => {
    cy.mount(<Counter initial={0} step={2} />)
    cy.get('[data-cy="increment"]').click().click()
    cy.get('[data-cy="count"]').should('have.text', '4')
    cy.get('[data-cy="decrement"]').click()
    cy.get('[data-cy="count"]').should('have.text', '2')
  })

  it('resets back to the initial value', () => {
    cy.mount(<Counter initial={3} />)
    cy.get('[data-cy="increment"]').click().click()
    cy.get('[data-cy="count"]').should('have.text', '5')
    cy.get('[data-cy="reset"]').click()
    cy.get('[data-cy="count"]').should('have.text', '3')
  })

  it('can go negative', () => {
    cy.mount(<Counter initial={0} />)
    cy.get('[data-cy="decrement"]').click().click()
    cy.get('[data-cy="count"]').should('have.text', '-2')
  })
})
