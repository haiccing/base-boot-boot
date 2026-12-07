# test/named-os/

The package's own test: its program run as a process, a stand-in package deployed as a named OS, end to end.

The program is started through the package's dispatcher, `main.js
/run`, as the package runs it in its floating instance, on a work folder
made for the test: its sources hold one stand-in, a bundle made by the
test that answers `/deploy` with a line of its arguments and exits.

## What it checks

- **Deployed**: exit 0, nothing on stderr; the stand-in's bundle placed
  in `<work>/mrepos/boot/os-1/packages/`; its `/deploy` invoked with the
  deployment folder, its line passed through.
- **Linked**: `<work>/mrepos/boot/boot/os-1/link.json`, `{ "uri":
  "boot/os-1" }`.
- **The outcome**: `Deployed: boot/os-1 from testorg/stand-in, at
  <work>.`, the last line.

## Not here

Each step and each failure, on stand-ins: the module's own tests,
`base-boot-boot`. A real package's deploy: that package's own
`deployed` test.
