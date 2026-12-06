# base-boot-boot

The minimal boot, run with Bare: it deploys a package given as a named OS, and the package unpacks itself there.

Like a computer's first boot, which installs and runs several operating
systems, more than one active at a time: each package given is deployed
under a name given, `boot/<name>`, side by side. The boot does folder
operations only: it places the package in a deployment of its own and
invokes its deploy there. A program, run and ended.

```sh
bare base-boot-boot.bundle /run <name> <org>/<package> [--work=<folder>]
```

## Links

- [test](test/)
- [test-reports](test-reports/)
- [modules](modules/)

## A named OS

- **Its name**: given at deploy, one segment, not starting with `.`;
  its unique URI `boot/<name>`, its folder `<work>/mrepos/boot/<name>/`. Several names
  side by side, the same package or not.
- **The boot namespace**: `<work>/mrepos/boot/`, no mrepo in it. An
  install's boot mrepo, `local/boot`, has its folder there today: the
  minimal boot needs a work folder of its own and refuses one where an
  mrepo is.
- **The sources**: `<work>/sources/`, found by position, nothing passed,
  nothing recorded; filling it is outside, not the boot's. Its
  structure, as every sources folder has it: `<org>/manifest.json`
  (`packages`, an entry a package by `<org>/<package>`: `file`, its
  bundle's path from the sources folder; `entries`, `run` among them for
  a program entry; `addons`, by sha256), `<org>/<package>.bundle`,
  `addons/<sha256>`.

## Usage

`<name> <org>/<package> [--work=<folder>]`: the work folder the current
one by default, made absolute. A line a step as it completes, with what
it acted on and its time; the outcome last, `Deployed: boot/<name> from
<org>/<package>, at <work>.`, exit 0; or `Failed at <step>: <why>` on
stderr, exit 1. The steps: `arguments`, `work folder`, `sources`,
`entry`, `folder`, `placed`, `deploy` (`base-boot-boot`, `deploy`). Run
again, the same: the folder and the placed files kept (a bundle
rewritten in place in the sources changes through its link: pinning, a
change pending), the package's deploy invoked again.

## The package's side

- **Its deploy, on its program entry**: `bare <placed bundle> deploy
  <deployment folder>`, run in that folder, its output passed through;
  exit 0, deployed; else its last line on stderr is the why. What it
  does from there is the package's.
- **None of today's answers it**: each package is brought to it when it
  is dealt with. One with a `run.js` does its own thing with `deploy`:
  the `haicc` app reads `deploy` as a URI and sends the command into the
  install at `HAICC_WORK`, or fails with none there;
  `base-package-runtime` takes `deploy` for an mrepo's folder and dies;
  `base-component-boot` takes no such argument and, run in the
  deployment folder, takes it for its work folder.

## Package

- `run.js`: the program. It hands the arguments, the Bare running it and
  the console to `deploy` of `base-boot-boot`, and exits with what it
  returns.
- `main.js`: the dispatcher, the bundle's main, generated. The program
  is its `/run` entry, named first so that no argument is taken for a
  test.
- **What it carries**: its program imports Bare's own modules only,
  nothing of the platform's, no git. The template's test modules,
  `mrepo-base-info` and `pkgm-base-check`, as every package carries
  them: for its tests, which bring the platform's modules and their
  addons into its bundle; its program never imports them.
- No mrepo side: an app is not linked into an mrepo.
