// The minimal boot, as a program: run with Bare from its bundle
// (bare base-boot-boot.bundle /run <name> <org>/<package> [--work=<folder>])
// or from the package's folder (bare run.js <name> <org>/<package>
// [--work=<folder>]).
//   <name>              the named OS: boot/<name>, at <work>/mrepos/boot/<name>/
//   <org>/<package>     the package given, from <work>/sources/
//   --work=<folder>     the work folder: the current one by default
// The Bare running this is the one the package's deploy is run with. Its
// exit code: 0 deployed, 1 failed.
// Our modules from the package's own modules/ (no node_modules above them here).
import process from './modules/node_modules/bare-process/index.js'
import { deploy } from './modules/pear-full-square/base-boot-boot/index.js'

// The arguments: after the script. Started through the dispatcher (bare
// <bundle> /run ..., bare main.js /run ...), the entry's own name comes
// first and is not one of them; only that one is taken off.
const script = process.argv[1] ?? ''
const args = process.argv.slice(/\.(js|bundle)$/.test(script) ? 2 : 1)
if (!/(^|\/)run\.js$/.test(script) && args[0] === '/run') args.shift()
// console: the program's output: a line a step, the outcome last; a failure on stderr
process.exit(await deploy({ args, bare: process.execPath, print: line => console.log(line), printError: line => console.error(line) }))
