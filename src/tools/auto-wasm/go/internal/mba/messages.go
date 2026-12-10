package mba

// Issue is a stable, localizable diagnostic from the simplification engine.
// The interface maps Code to display text; Detail carries engine values such as
// an unparsed source fragment and is never used as a message key.
type Issue struct {
	Code   string `json:"code"`
	Detail string `json:"detail,omitempty"`
}

// Engine diagnostic codes. They are part of the WASM API, not display text.
const (
	CodeEmptyInput           = "empty-input"
	CodeInputTooLarge        = "input-too-large"
	CodeNoMatchingStatement  = "no-matching-statement"
	CodeUnparsedInput        = "unparsed-input"
	CodeUnparsedReturn       = "unparsed-return"
	CodeUnparsedExpression   = "unparsed-expression"
	CodeControlFlowFlattened = "control-flow-flattened"
	CodeControlFlowNoMerge   = "control-flow-no-merge"
	CodeExpansionLimit       = "expansion-limit"
	CodeBadRequest           = "bad-request"
	CodeInternalError        = "internal-error"
)

// Trace reasons. Definition and Step carry one of these codes; the interface
// renders the sentence.
const (
	ReasonKept       = "kept"
	ReasonMerged     = "merged-or-removed"
	ReasonSimplified = "mba-simplified"
	ReasonMemory     = "memory-update"
	ReasonGenerated  = "generated-temporary"
)

// Sampled-verification codes.
const (
	CodeVerificationIdentical    = "identical"
	CodeVerificationStraightLine = "straight-line-only"
	CodeVerificationNoReferences = "no-common-references"
	CodeVerificationEvaluation   = "evaluation-failed"
	CodeVerificationMemory       = "memory-mismatch"
	CodeVerificationVariable     = "variable-mismatch"
	CodeVerificationSampled      = "sampled-checks"
)

func issue(code, detail string) Issue {
	return Issue{Code: code, Detail: detail}
}
