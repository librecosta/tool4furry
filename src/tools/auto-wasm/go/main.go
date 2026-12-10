//go:build js && wasm

// Command auto-wasm exposes the AutoMBA simplification engine to the browser.
// It is built with GOOS=js GOARCH=wasm and driven by a module Worker; see
// README.md for the exact rebuild command. The Z3 / SMT equivalence mode of the
// upstream desktop application is intentionally absent: only the deterministic
// sampled differential check is compiled in.
package main

import (
	"encoding/json"
	"strings"
	"syscall/js"

	"tool4furry/auto-wasm/internal/mba"
)

// SimplifyRequest mirrors the tool's settings payload.
type SimplifyRequest struct {
	Code                string `json:"code"`
	Width               int    `json:"width"`
	Mode                string `json:"mode"`
	Roots               string `json:"roots"`
	PreserveSideEffects bool   `json:"preserveSideEffects"`
	DeadCode            bool   `json:"deadCode"`
	ExtendedC           bool   `json:"extendedC"`
	Signed              bool   `json:"signed"`
	CSE                 bool   `json:"cse"`
	ImpureCalls         string `json:"impureCalls"`
	Verify              bool   `json:"verify"`
}

// Result is the complete engine response. Every diagnostic is a code that the
// interface localizes; the engine returns no display text of its own.
type Result struct {
	Output       string            `json:"output"`
	Error        *mba.Issue        `json:"error,omitempty"`
	Changed      bool              `json:"changed"`
	Statements   int               `json:"statements"`
	Simplified   int               `json:"simplified"`
	Merged       int               `json:"merged"`
	Passes       int               `json:"passes"`
	Warnings     []mba.Issue       `json:"warnings,omitempty"`
	Verification *mba.Verification `json:"verification,omitempty"`
	Definitions  []mba.Definition  `json:"definitions,omitempty"`
	Steps        []mba.Step        `json:"steps,omitempty"`
}

func splitNames(list string) []string {
	var names []string
	for _, name := range strings.FieldsFunc(list, func(r rune) bool {
		return r == ';' || r == ',' || r == '\n' || r == ' ' || r == '\t'
	}) {
		if name = strings.TrimSpace(name); name != "" {
			names = append(names, name)
		}
	}
	return names
}

func engineOptions(req SimplifyRequest) mba.Options {
	return mba.Options{
		DeadCode:    req.DeadCode,
		ExtendedC:   req.ExtendedC,
		Signed:      req.Signed,
		CSE:         req.CSE,
		ImpureCalls: splitNames(req.ImpureCalls),
	}
}

func simplify(req SimplifyRequest) (out Result) {
	opt := engineOptions(req)
	width := req.Width
	var res mba.ProcessResult
	switch req.Mode {
	case "refs":
		res = mba.ProcessRefsWithOptions(req.Code, uint(width), req.Roots, req.PreserveSideEffects, opt)
	case "deep":
		res = mba.ProcessDeepWithOptions(req.Code, uint(width), opt)
	case "iterate":
		res = mba.ProcessWithOptions(req.Code, uint(width), true, opt)
	default:
		res = mba.ProcessWithOptions(req.Code, uint(width), false, opt)
	}
	out.Output = res.Output
	if res.Error.Code != "" {
		out.Error = &res.Error
	}
	out.Changed = res.Changed
	out.Statements = res.Statements
	out.Simplified = res.Simplified
	out.Merged = res.Merged
	out.Passes = res.Passes
	out.Warnings = res.Warnings
	if res.Error.Code == "" {
		defs, steps := mba.AnalyzeDefinitions(req.Code, out.Output, uint(width))
		out.Definitions = defs
		out.Steps = steps
		if req.Verify {
			verification := mba.VerifyCodeWithOptions(req.Code, out.Output, uint(width), opt)
			out.Verification = &verification
		}
	}
	return out
}

func runJSON(payload string) (encoded string) {
	var req SimplifyRequest
	defer func() {
		if recover() != nil {
			encoded = `{"error":{"code":"internal-error"}}`
		}
	}()
	if err := json.Unmarshal([]byte(payload), &req); err != nil {
		return `{"error":{"code":"bad-request"}}`
	}
	result := simplify(req)
	bytes, err := json.Marshal(result)
	if err != nil {
		return `{"error":{"code":"internal-error"}}`
	}
	return string(bytes)
}

func main() {
	api := js.Global().Get("Object").New()
	api.Set("simplify", js.FuncOf(func(_ js.Value, args []js.Value) any {
		if len(args) != 1 || args[0].Type() != js.TypeString {
			return `{"error":{"code":"bad-request"}}`
		}
		return runJSON(args[0].String())
	}))
	js.Global().Set("autoWasmApi", api)
	js.Global().Set("autoWasmReady", true)
	select {}
}
