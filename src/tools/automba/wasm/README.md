# AutoMBA engine artifact

`automba.wasm` is compiled from the AutoMBA project and is **not** built from
source kept in this repository. This directory holds only the artifact, the Go
runtime glue it needs, and their provenance.

| Item | Value |
| --- | --- |
| Engine | AutoMBA (Mixed Boolean-Arithmetic deobfuscator) v1.1.0 |
| Source | `D:\Workspace\Projects\AutoMBA - 副本`, commit `812dbe8` |
| Wasm entry | `cmd/automba-wasm/main.go` (JSON bridge; the engine in `internal/mba` is compiled unchanged) |
| Toolchain | `go1.27.4`, `GOOS=js GOARCH=wasm` |
| Command | `GOOS=js GOARCH=wasm go build -trimpath -ldflags "-s -w" -o dist-wasm/automba.wasm ./cmd/automba-wasm` |
| Size | 5,715,229 bytes |
| SHA-256 | `8466d8810aad158e5f52b49c3e9d0efcfa677db974c222845999315aadad01b2` |
| Runtime glue | `wasm_exec.js`, copied from `GOROOT/lib/wasm/wasm_exec.js` (Go 1.27.4); the only local change is one leading `// @ts-nocheck` line for this repository's type check |

The engine keeps every AutoMBA feature: normal / simplify-again / deep /
root-merge modes, CSE, dead-code removal, signed semantics, extended C
expressions, non-pure call annotations and the deterministic 256-sample
differential check. The Z3 / SMT mode is desktop-only by nature — it launches an
external solver — so the browser build has no solver path; nothing else is
removed.

`cmd/automba-wasm/main.go` is an adapter, not a fork: it accepts one JSON
request, calls `internal/mba`, and translates the engine's Chinese/English
diagnostics into stable codes with values so the interface can localize them.
Unknown diagnostics pass through with their original text.

## Rebuild

The engine source lives in the AutoMBA project, so rebuilds happen there:

1. In the AutoMBA copy, keep `cmd/automba-wasm/` and run the command above.
2. Copy `dist-wasm/automba.wasm` here as `automba.wasm`.
3. Refresh `wasm_exec.js` from `GOROOT/lib/wasm/wasm_exec.js` whenever the Go
   toolchain changes, and re-apply the `// @ts-nocheck` line.
4. Update the size and hash in this table and in
   [../automba.NOTICE.txt](../automba.NOTICE.txt).

Nothing here is compiled by the site build; the Worker fetches the hashed
module on the first run.
