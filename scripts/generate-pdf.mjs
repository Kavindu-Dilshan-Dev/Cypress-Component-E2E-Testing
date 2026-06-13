import PDFDocument from 'pdfkit'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const COLORS = {
  text: '#1f2933',
  muted: '#6b7280',
  rule: '#d1d5db',
  passed: '#15803d',
  failed: '#b91c1c',
  pending: '#b45309',
  trackBg: '#e5e7eb',
}

const STATE_LABEL = {
  passed: 'PASS',
  failed: 'FAIL',
  pending: 'PEND',
}

// Recursively pull every test out of a mochawesome result/suite node.
function collectTests(node, fileLabel, acc) {
  if (Array.isArray(node.tests)) {
    for (const t of node.tests) {
      const state =
        t.state ||
        (t.pass ? 'passed' : t.fail ? 'failed' : t.pending ? 'pending' : 'unknown')
      acc.push({
        file: fileLabel,
        suite: node.title || '',
        title: t.title || t.fullTitle || '(untitled)',
        state,
        duration: t.duration || 0,
        err: t.err && t.err.message ? String(t.err.message) : '',
      })
    }
  }
  if (Array.isArray(node.suites)) {
    for (const s of node.suites) collectTests(s, fileLabel, acc)
  }
}

function ms(n) {
  if (n >= 1000) return `${(n / 1000).toFixed(2)} s`
  return `${Math.round(n)} ms`
}

export async function generatePdf(inputJsonPath, outputPdfPath) {
  const raw = JSON.parse(fs.readFileSync(inputJsonPath, 'utf8'))
  const results = raw.results || []

  const tests = []
  for (const result of results) {
    const fileLabel = result.file || result.fullFile || '(unknown file)'
    collectTests(result, fileLabel, tests)
  }

  const stats = raw.stats || {}
  const total = stats.tests ?? tests.length
  const passed = stats.passes ?? tests.filter((t) => t.state === 'passed').length
  const failed = stats.failures ?? tests.filter((t) => t.state === 'failed').length
  const pending = stats.pending ?? tests.filter((t) => t.state === 'pending').length
  const duration = stats.duration ?? tests.reduce((s, t) => s + t.duration, 0)
  const passRate = total > 0 ? (passed / total) * 100 : 0

  // Group tests by file, preserving first-seen order.
  const byFile = new Map()
  for (const t of tests) {
    if (!byFile.has(t.file)) byFile.set(t.file, [])
    byFile.get(t.file).push(t)
  }

  fs.mkdirSync(path.dirname(outputPdfPath), { recursive: true })

  const doc = new PDFDocument({ size: 'A4', margin: 50 })
  const stream = fs.createWriteStream(outputPdfPath)
  doc.pipe(stream)

  const left = doc.page.margins.left
  const right = doc.page.width - doc.page.margins.right
  const usableWidth = right - left
  const bottom = () => doc.page.height - doc.page.margins.bottom

  const ensureSpace = (needed) => {
    if (doc.y + needed > bottom()) doc.addPage()
  }

  const rule = () => {
    ensureSpace(16)
    doc.moveDown(0.4)
    doc
      .strokeColor(COLORS.rule)
      .lineWidth(1)
      .moveTo(left, doc.y)
      .lineTo(right, doc.y)
      .stroke()
    doc.moveDown(0.6)
  }

  // ---- Title ----
  doc.font('Helvetica-Bold').fontSize(24).fillColor(COLORS.text).text('Cypress Test Report')
  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor(COLORS.muted)
    .text('Component tests (React) + E2E against the-internet.herokuapp.com')
  doc.text(`Generated: ${new Date().toISOString().replace('T', ' ').slice(0, 19)} UTC`)
  rule()

  // ---- Summary ----
  doc.font('Helvetica-Bold').fontSize(14).fillColor(COLORS.text).text('Summary')
  doc.moveDown(0.4)

  const line = (label, value, color) => {
    doc.font('Helvetica').fontSize(11).fillColor(COLORS.muted).text(label, { continued: true })
    doc.font('Helvetica-Bold').fillColor(color || COLORS.text).text(String(value))
  }

  line('Total tests:   ', total)
  line('Passed:        ', passed, COLORS.passed)
  line('Failed:        ', failed, failed > 0 ? COLORS.failed : COLORS.text)
  line('Pending:       ', pending, pending > 0 ? COLORS.pending : COLORS.text)
  line('Pass rate:     ', `${passRate.toFixed(1)} %`, passRate === 100 ? COLORS.passed : COLORS.text)
  line('Duration:      ', ms(duration))
  if (stats.start) line('Run started:   ', String(stats.start).replace('T', ' ').slice(0, 19))

  // Pass-rate bar
  doc.moveDown(0.6)
  ensureSpace(24)
  const barY = doc.y
  const barH = 12
  doc.roundedRect(left, barY, usableWidth, barH, 3).fill(COLORS.trackBg)
  const fillW = Math.max(0, Math.min(1, passRate / 100)) * usableWidth
  if (fillW > 0) {
    doc.roundedRect(left, barY, fillW, barH, 3).fill(failed > 0 ? COLORS.failed : COLORS.passed)
  }
  doc.y = barY + barH
  doc.moveDown(0.4)
  rule()

  // ---- Results by spec file ----
  doc.font('Helvetica-Bold').fontSize(14).fillColor(COLORS.text).text('Results by spec file')
  doc.moveDown(0.3)

  if (byFile.size === 0) {
    doc.font('Helvetica').fontSize(11).fillColor(COLORS.muted).text('No test results found.')
  }

  for (const [file, fileTests] of byFile) {
    const filePassed = fileTests.filter((t) => t.state === 'passed').length
    ensureSpace(40)
    doc.moveDown(0.4)
    doc
      .font('Helvetica-Bold')
      .fontSize(11)
      .fillColor(COLORS.text)
      .text(file, { continued: true })
      .font('Helvetica')
      .fontSize(9)
      .fillColor(COLORS.muted)
      .text(`   (${filePassed}/${fileTests.length} passed)`)
    doc.moveDown(0.2)

    for (const t of fileTests) {
      ensureSpace(t.err ? 44 : 18)
      const color = COLORS[t.state] || COLORS.muted
      const tag = STATE_LABEL[t.state] || t.state.toUpperCase()
      doc
        .font('Helvetica-Bold')
        .fontSize(9)
        .fillColor(color)
        .text(`  ${tag}  `, { continued: true })
        .font('Helvetica')
        .fontSize(10)
        .fillColor(COLORS.text)
        .text(t.title, { continued: true })
        .fontSize(8)
        .fillColor(COLORS.muted)
        .text(`   ${ms(t.duration)}`)

      if (t.err) {
        ensureSpace(28)
        const msg = t.err.length > 400 ? `${t.err.slice(0, 400)}…` : t.err
        doc
          .font('Helvetica')
          .fontSize(8)
          .fillColor(COLORS.failed)
          .text(msg, left + 28, doc.y, { width: usableWidth - 28 })
      }
    }
  }

  doc.end()

  await new Promise((resolve, reject) => {
    stream.on('finish', resolve)
    stream.on('error', reject)
  })

  return outputPdfPath
}

// Allow running standalone: node scripts/generate-pdf.mjs [input.json] [output.pdf]
const invokedDirectly =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (invokedDirectly) {
  const input = process.argv[2] || 'cypress/reports/merged.json'
  const output = process.argv[3] || 'cypress/reports/cypress-report.pdf'
  generatePdf(input, output)
    .then((p) => console.log('PDF written:', p))
    .catch((err) => {
      console.error('Failed to generate PDF:', err)
      process.exit(1)
    })
}
