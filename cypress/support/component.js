// Loaded automatically before every component spec file.
import { mount } from 'cypress/react'
import './commands'
import '../../src/index.css'

Cypress.Commands.add('mount', mount)
