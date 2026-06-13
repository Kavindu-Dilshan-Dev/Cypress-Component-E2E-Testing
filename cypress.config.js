const { defineConfig } = require('cypress')

// Shared mochawesome reporter config. Each spec writes its own JSON into
// cypress/reports/.jsons; the orchestrator (scripts/test-and-report.mjs)
// merges them and renders HTML + PDF afterwards.
const reporterOptions = {
  reportDir: 'cypress/reports/.jsons',
  overwrite: false,
  html: false,
  json: true,
}

module.exports = defineConfig({
  reporter: 'mochawesome',
  reporterOptions,
  video: false,
  screenshotsFolder: 'cypress/reports/screenshots',

  e2e: {
    baseUrl: 'https://the-internet.herokuapp.com',
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    supportFile: 'cypress/support/e2e.js',
    setupNodeEvents(on, config) {
      return config
    },
  },

  component: {
    devServer: {
      framework: 'react',
      bundler: 'vite',
    },
    specPattern: 'src/**/*.cy.{js,jsx,ts,tsx}',
    supportFile: 'cypress/support/component.js',
    indexHtmlFile: 'cypress/support/component-index.html',
  },
})
