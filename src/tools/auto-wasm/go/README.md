# AutoWASM engine source

This directory is the Go source of the engine consumed by
`src/tools/auto-wasm/AutoWasm.tsx`. The committed artifact is
`../wasm/auto-wasm.wasm`; nothing here runs during a site build, and no Go
toolchain is needed to build or test the site.

- `internal/mba/` — the simplification engine copied from AutoMBA v1.0.0
  (commit `6774218`, see `../auto-wasm.NOTICE.txt`). Upstream tests are kept.
- `main.go` — the `js/wasm` entry point. It installs `autoWasmApi.simplify`
  (JSON in, JSON out) on `globalThis`, sets `autoWasmReady`, then blocks.
- `wasm_exec.js` — the Go 1.27.4 runtime glue (identical to the distribution
  apart from one leading `// @ts-nocheck` line), imported by the Worker as a
  side-effect module.

## Differences from upstream AutoMBA v1.0.0

1. **No Z3 / SMT mode.** `smt.go`, `smt_flow.go` and `smt_flow_test.go` are not
   part of this port, and `mba.Options` no longer carries `Z3Path`. The only
   equivalence mode left is the deterministic 256-sample differential check in
   `verify_code.go`. There is no solver discovery, no temporary directory and no
   subprocess execution anywhere in the module.
2. **Diagnostics are codes.** `mba.ProcessResult.Error`, `.Warnings`,
   `Analysis` reasons and `Verification` results carry stable codes
   (`messages.go`) plus engine values instead of Chinese sentences, and
   `Defined`/`Removed` flags replace the literal `(generated)`/`(removed)`
   placeholders. `AutoWasm.tsx` maps the codes through `src/i18n/resources/auto-wasm.ts`.
3. **Desktop-only code was dropped.** The WebView2 UI, `config.json`
   persistence, the `-cli` flags, Windows profile preparation and Z3 path
   pickers are not ported. `main.go` here is the JSON bridge only.

Everything else — the lexer, parser, simplifier, ANF/bit-slice analysis,
reference merge, deep propagation, dead-code elimination and CSE — is the
upstream implementation.

## Rebuild the WebAssembly module

Requires Go 1.24 or newer (verified with 1.27.4). From this directory:

```sh
# 1. Check and unit-test the engine. The js/wasm vet also covers main.go,
#    which native builds skip because of its build tag.
go test ./...
GOOS=js GOARCH=wasm go vet ./...

# 2. Build the module the Worker loads.
GOOS=js GOARCH=wasm go build -trimpath -ldflags "-s -w" -o ../wasm/auto-wasm.wasm .

# 3. Refresh the runtime glue whenever the Go toolchain changes. The Worker
#    imports it as a module, so it stays identical to the distribution apart
#    from the leading `// @ts-nocheck` line.
cp "$(go env GOROOT)/lib/wasm/wasm_exec.js" ./wasm_exec.js
```

The build is reproducible for one Go version; a different toolchain produces a
different runtime and therefore different bytes.

## Verify the artifact

```sh
# The module should report the simplification engine through the JSON bridge.
# `tests/auto-wasm-engine.test.ts` validates the committed bytes are a real
# WebAssembly module; the browser Worker path is exercised by running the tool
# in DEV at /tools/auto-wasm/.
```
