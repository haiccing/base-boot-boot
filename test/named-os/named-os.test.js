// The package's own test: its program run as a process, through the
// package's dispatcher, as the package runs it, on a work folder made here
// with its sources (README.md beside it). One stand-in, end to end.
import test from '../../modules/node_modules/brittle/index.js'
import Bundle from '../../modules/node_modules/bare-bundle/index.js'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from '../../modules/node_modules/bare-fs/index.js'
import os from '../../modules/node_modules/bare-os/index.js'
import { join, dirname } from '../../modules/node_modules/bare-path/index.js'
import { fileURLToPath } from '../../modules/node_modules/bare-url/index.js'
import { spawn } from '../../modules/node_modules/bare-subprocess/index.js'

const pkg = join(dirname(fileURLToPath(import.meta.url)), '..', '..')

// A stand-in package's bundle: one file, /main.mjs, its main, importing
// nothing, answering /deploy <folder>: a line with its arguments, exit 0
// (Bare.exitCode, not Bare.exit, which may drop a line written into a pipe).
function standIn () {
  const b = new Bundle()
  b.write('/main.mjs', Buffer.from("console.log('stand-in: ' + Bare.argv.slice(2).join(' '))\nBare.exitCode = 0\n"), { main: true })
  return b.toBuffer()
}

// The program through the dispatcher: bare main.js /run <argument>...;
// what it printed, what it said on stderr, its exit code.
function boot (args) {
  return new Promise(resolve => {
    const child = spawn(os.execPath(), [join(pkg, 'main.js'), '/run', ...args], { stdio: ['ignore', 'pipe', 'pipe'] })
    let out = ''
    let err = ''
    child.stdout.on('data', d => { out += d })
    child.stderr.on('data', d => { err += d })
    child.on('close', code => resolve({ code, out, err }))
  })
}

test('a stand-in deployed as a named OS: its deploy invoked in its folder, its link made, the outcome last, exit 0', async (t) => {
  const work = mkdtempSync(join(os.tmpdir(), 'boot-boot-os-'))
  try {
    const sources = join(work, 'sources')
    mkdirSync(join(sources, 'testorg'), { recursive: true })
    writeFileSync(join(sources, 'testorg', 'stand-in.bundle'), standIn())
    writeFileSync(join(sources, 'testorg', 'manifest.json'), JSON.stringify({ packages: { 'testorg/stand-in': { file: 'testorg/stand-in.bundle', entries: ['deploy'], addons: [] } } }, null, 2) + '\n')
    const r = await boot(['testorg/stand-in', 'os-1', `--work=${work}`])
    const dir = join(work, 'mrepos', 'boot', 'os-1')
    const lines = r.out.trim().split('\n')
    t.is(r.code, 0, 'exit 0')
    t.is(r.err, '', 'nothing on stderr')
    t.ok(lines.includes(`stand-in: /deploy ${dir}`), 'the stand-in invoked: /deploy and its deployment folder')
    t.ok(existsSync(join(dir, 'packages', 'testorg', 'stand-in.bundle')), 'its bundle placed in its folder')
    t.is(readFileSync(join(work, 'mrepos', 'boot', 'boot', 'os-1', 'link.json'), 'utf8'), '{\n  "uri": "boot/os-1"\n}\n', 'its link in the boot\'s own folder: boot/boot/os-1, to boot/os-1')
    t.is(lines.at(-1), `Deployed: boot/os-1 from testorg/stand-in, at ${work}.`, 'the outcome, last')
  } finally { rmSync(work, { recursive: true, force: true }) }
})
