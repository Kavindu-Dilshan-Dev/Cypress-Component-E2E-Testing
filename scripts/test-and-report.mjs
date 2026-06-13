import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { merge } from 'mochawesome-merge'
import marge from 'mochawesome-report-generator'
import { generatePdf } from './generate-pdf.mjs'

const root = process.cwd()
const reportsDir = path.join(root, 'cypress', 'reports')
const jsonsDir = path.join(reportsDir, '.jsons')
const jsonGlob = 'cypress/reports/.jsons/*.json' // forward slashes for glob

// 1. Clean previous reports.
fs.rmSync(reportsDir, { recursive: true, force: true })
fs.mkdirSync(jsonsDir, { recursive: true })

// Strip ELECTRON_RUN_AS_NODE so Cypress's Electron binary boots correctly
// (VS Code's extension host sets it, which otherwise breaks Cypress).
const cypressEnv = { ...process.env }
delete cypressEnv.ELECTRON_RUN_AS_NODE

// 2. Run a Cypress testing type. Returns the process exit code (0 = all passed).
function runCypress(type) {
  console.log(`\n========== Cypress ${type.toUpperCase()} ==========`)
  const res = spawnSync('npx', ['cypress', 'run', `--${type}`], {
    stdio: 'inherit',
    shell: true,
    cwd: root,
    env: cypressEnv,
  })
  return res.status ?? 1
}

const componentStatus = runCypress('component')
const e2eStatus = runCypress('e2e')

// 3. Merge per-spec JSON reports.
let report
try {
  report = await merge({ files: [jsonGlob] })
} catch (err) {
  console.error('Could not merge mochawesome reports:', err.message)
  process.exit(1)
}

const mergedPath = path.join(reportsDir, 'merged.json')
fs.writeFileSync(mergedPath, JSON.stringify(report, null, 2))

// 4. Generate the standard mochawesome HTML report.
await marge.create(report, {
  reportDir: path.join(reportsDir, 'html'),
  reportFilename: 'index',
  reportTitle: 'Cypress Component + E2E Report',
  reportPageTitle: 'Cypress Test Report',
  charts: true,
  overwrite: true,
  inline: true,
})

// 5. Generate the PDF report.
const pdfPath = path.join(reportsDir, 'cypress-report.pdf')
await generatePdf(mergedPath, pdfPath)

const s = report.stats || {}
console.log('\n================ SUMMARY ================')
console.log(`Tests:   ${s.tests ?? '?'}`)
console.log(`Passed:  ${s.passes ?? '?'}`)
console.log(`Failed:  ${s.failures ?? '?'}`)
console.log(`Pending: ${s.pending ?? '?'}`)
console.log('\nReports written:')
console.log(' - PDF :', pdfPath)
console.log(' - HTML:', path.join(reportsDir, 'html', 'index.html'))
console.log(' - JSON:', mergedPath)

// Mirror test outcome in the exit code (report is already written above).
process.exit(componentStatus || e2eStatus ? 1 : 0)
