# Compatibility

This contract covers observable behavior of published pages and tools.

- Public tool slugs, locale prefixes and default-locale URLs stay stable unless a change includes an explicit migration. Link to real destinations using the shared regional availability model. Keep navigation fallback separate from searchable alternates.
- Public pages retain real static headings, content and links, including use without JavaScript where supported. Canonical, hreflang and social metadata reflect the actual equivalent pages. See [Site and discovery](../docs/site-and-discovery.md).
- Preserve supported keyboard, focus-return, responsive, touch and reduced-motion behavior through shared UI changes. See [Design](../.agents/design.md) for state and interaction recipes.
- File downloads represent current successful results with the stated format and extension. Errors, expired work or invalid bytes cannot be reported as a successful result. See [Image processing](image-processing.md) and [Browser processing](../docs/browser-processing.md).
- Document significant public changes and verify affected behavior. Use the [Playbook](../.agents/playbook.md) for verification and release documentation.
