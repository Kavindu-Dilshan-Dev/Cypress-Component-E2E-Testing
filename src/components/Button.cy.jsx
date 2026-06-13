import Button from './Button.jsx'

describe('<Button /> component', () => {
  it('renders the provided label', () => {
    cy.mount(<Button label="Save changes" />)
    cy.get('[data-cy="button"]').should('have.text', 'Save changes')
  })

  it('falls back to a default label', () => {
    cy.mount(<Button />)
    cy.get('[data-cy="button"]').should('have.text', 'Click me')
  })

  it('calls onClick when clicked', () => {
    const onClick = cy.stub().as('onClick')
    cy.mount(<Button label="Tap" onClick={onClick} />)
    cy.get('[data-cy="button"]').click()
    cy.get('@onClick').should('have.been.calledOnce')
  })

  it('does not fire onClick when disabled', () => {
    const onClick = cy.stub().as('onClick')
    cy.mount(<Button label="Nope" disabled onClick={onClick} />)
    cy.get('[data-cy="button"]').should('be.disabled')
    cy.get('[data-cy="button"]').click({ force: true })
    cy.get('@onClick').should('not.have.been.called')
  })

  it('applies the variant class', () => {
    cy.mount(<Button label="Danger" variant="danger" />)
    cy.get('[data-cy="button"]').should('have.class', 'btn-danger')
  })
})
