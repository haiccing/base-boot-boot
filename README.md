# base-boot-boot

The minimal boot, run with Bare: it deploys a package given as a named OS, and the package unpacks itself there.

Like a computer's first boot, which installs and runs several operating
systems, more than one active at a time: each package given is deployed
under a name, `boot/<name>`, side by side. The boot does folder
operations only: it places the package in a deployment of its own,
invokes its `/deploy` there, and links to it from its own folder,
`boot/boot`. A program, run and ended.

```sh
bare base-boot-boot.bundle /run <org>/<package> [<name>] [--work=<folder>]
```

## Links

- [test](test/)
- [test-reports](test-reports/)
- [modules](modules/)

## A named OS

- **Its name**: given at deploy, else the package's
  (`haiccing/base-runtime-minimal` gives `base-runtime-minimal`); one
  segment, not starting with `.`, not `boot`; its unique URI
  `boot/<name>`, its folder `<work>/mrepos/boot/<name>/`. Several names
  side by side, the same package or not.
- **The boot's own folder**: `boot/boot`, `<work>/mrepos/boot/boot/`, no
  mrepo, no git: a position for each named OS deployed,
  `boot/<name>/link.json`, `{ "uri": "boot/<name>" }`, made once its
  deploy has passed: the folder form of an mrepo's link, the simplest
  that names where it leads.
- **The boot namespace**: `<work>/mrepos/boot/`, no mrepo in it. An
  install's boot mrepo, `local/boot`, has its folder there today: the
  minimal boot needs a work folder of its own and refuses one where an
  mrepo is.
- **The sources**: `<work>/sources/`, found by position, nothing passed,
  nothing recorded; filling it is outside, not the boot's. Its
  structure, as every sources folder has it: `<org>/manifest.json`
  (`packages`, an entry a package by `<org>/<package>`: `file`, its
  bundle's path from the sources folder; `entries`, `deploy` among them
  for a package with a `deploy.js`; `addons`, by sha256),
  `<org>/<package>.bundle`, `addons/<sha256>`.

## Usage

`<org>/<package> [<name>] [--work=<folder>]`: the name the package's by
default; the work folder the current one by default, made absolute. A
line a step as it completes, with what it acted on and its time; the
outcome last, `Deployed: boot/<name> from <org>/<package>, at
<work>.`, exit 0; or `Failed at <step>: <why>` on stderr, exit 1. The
steps: `arguments`, `work folder`, `sources`, `entry`, `folder`,
`placed`, `deploy`, `link` (`base-boot-boot`, `deploy`). Run again, the
same: the folder and the placed files kept (a bundle rewritten in place
in the sources changes through its link: pinning, a change pending),
the package's deploy invoked again, its link kept, or repaired.

## The package's side

- **Its deploy, its `/deploy` entry**: `bare <placed bundle> /deploy
  <deployment folder>`, run in that folder, its output passed through;
  exit 0, deployed; else its last line on stderr is the why. The
  package needs no program: its dispatcher calls its `deploy.js`
  (`base-docs-package`, the structure table); what it does from there
  is the package's.
- **Refused without it**: the `entry` step, no `deploy` in its manifest
  entry's `entries`: `<org>/<package> has no deploy entry (no deploy in
  its entries): it cannot unpack itself`; a package without one answers
  `/deploy` with a refusal, exit 1.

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
