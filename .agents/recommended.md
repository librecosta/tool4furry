# Recommended

1. Prefer extending existing shared foundations over creating parallel implementations.
2. Prefer direct, coherent implementations over speculative abstractions and unnecessary defensive code.
3. Prefer existing dependencies and platform capabilities before introducing new dependencies.
4. Prefer user-controlled resource usage and meaningful performance guidance over arbitrary hard limits in browser-local tools.
5. Prefer targeted verification during development and add a test only when it covers a meaningful failure beyond existing checks. Use the [Playbook](playbook.md#verification) to choose the verification layer.
6. Prefer permissive handling of valid inputs and workflows. Keep engineering constraints proportional to real technical, security, and correctness needs rather than restricting reasonable user behavior.
