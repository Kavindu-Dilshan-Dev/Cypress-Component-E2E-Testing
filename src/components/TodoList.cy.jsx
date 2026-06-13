import TodoList from './TodoList.jsx'

describe('<TodoList /> component', () => {
  it('renders the initial items', () => {
    cy.mount(<TodoList initialItems={['First', 'Second']} />)
    cy.get('[data-cy="todo-item"]').should('have.length', 2)
    cy.get('[data-cy="todo-remaining"]').should('have.text', '2 items left')
  })

  it('adds a new item via the Add button', () => {
    cy.mount(<TodoList />)
    cy.get('[data-cy="todo-input"]').type('Buy milk')
    cy.get('[data-cy="todo-add"]').click()
    cy.get('[data-cy="todo-item"]').should('have.length', 1)
    cy.get('[data-cy="todo-text"]').should('have.text', 'Buy milk')
  })

  it('adds a new item via the Enter key', () => {
    cy.mount(<TodoList />)
    cy.get('[data-cy="todo-input"]').type('Walk dog{enter}')
    cy.get('[data-cy="todo-item"]').should('have.length', 1)
  })

  it('ignores empty / whitespace-only input', () => {
    cy.mount(<TodoList />)
    cy.get('[data-cy="todo-input"]').type('   ')
    cy.get('[data-cy="todo-add"]').click()
    cy.get('[data-cy="todo-item"]').should('have.length', 0)
  })

  it('toggles an item as done and updates the remaining count', () => {
    cy.mount(<TodoList initialItems={['Task A', 'Task B']} />)
    cy.get('[data-cy="todo-text"]').first().click()
    cy.get('[data-cy="todo-item"]').first().should('have.class', 'done')
    cy.get('[data-cy="todo-remaining"]').should('have.text', '1 item left')
  })

  it('removes an item', () => {
    cy.mount(<TodoList initialItems={['Task A', 'Task B']} />)
    cy.get('[data-cy="todo-remove"]').first().click()
    cy.get('[data-cy="todo-item"]').should('have.length', 1)
    cy.get('[data-cy="todo-text"]').should('have.text', 'Task B')
  })
})
