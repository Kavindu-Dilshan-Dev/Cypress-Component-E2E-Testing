import LoginForm from './LoginForm.jsx'

describe('<LoginForm /> component', () => {
  it('shows a validation error when fields are empty', () => {
    cy.mount(<LoginForm />)
    cy.get('[data-cy="submit"]').click()
    cy.get('[data-cy="error"]').should('contain.text', 'required')
  })

  it('does not call onSubmit when invalid', () => {
    const onSubmit = cy.stub().as('onSubmit')
    cy.mount(<LoginForm onSubmit={onSubmit} />)
    cy.get('[data-cy="submit"]').click()
    cy.get('@onSubmit').should('not.have.been.called')
  })

  it('submits the entered credentials', () => {
    const onSubmit = cy.stub().as('onSubmit')
    cy.mount(<LoginForm onSubmit={onSubmit} />)
    cy.get('[data-cy="username"]').type('tomsmith')
    cy.get('[data-cy="password"]').type('SuperSecretPassword!')
    cy.get('[data-cy="submit"]').click()
    cy.get('@onSubmit').should('have.been.calledOnceWith', {
      username: 'tomsmith',
      password: 'SuperSecretPassword!',
    })
  })

  it('clears the error once valid input is provided', () => {
    cy.mount(<LoginForm onSubmit={cy.stub()} />)
    cy.get('[data-cy="submit"]').click()
    cy.get('[data-cy="error"]').should('be.visible')
    cy.get('[data-cy="username"]').type('user')
    cy.get('[data-cy="password"]').type('pass')
    cy.get('[data-cy="submit"]').click()
    cy.get('[data-cy="error"]').should('not.exist')
  })
})
