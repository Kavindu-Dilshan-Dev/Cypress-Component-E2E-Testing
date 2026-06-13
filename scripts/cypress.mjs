// Thin Cypress launcher.
//
// VS Code's extension host (and some other Electron-based parents) export
// ELECTRON_RUN_AS_NODE=1, which makes Cypress's bundled Electron binary boot
// as plain Node. Cypress then fails its smoke test with:
//   "Cypress.exe: bad option: --smoke-test"
// Stripping the variable before launching fixes it. This wrapper lets every
// npm "cy:*" script run reliably from inside VS Code or a normal terminal.
import { spawnSync } from 'node:child_process'

const env = { ...process.env }
delete env.ELECTRON_RUN_AS_NODE

const args = process.argv.slice(2)
const res = spawnSync('npx', ['cypress', ...args], {
  stdio: 'inherit',
  shell: true,
  env,
})

process.exit(res.status ?? 1)
