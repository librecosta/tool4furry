# Design

## Direction

Tool4Furry is a calm, modern creative toolbox. Favor clear hierarchy, soft surfaces, purposeful interactions and unobtrusive controls that leave attention on the user's work. Use Soft Slate neutrals and the production Lavender accent. Keep brand orange and the independent dark Header/Footer identity distinct from the interactive accent. Light and dark themes express the same hierarchy through mode-specific surfaces.

## Visual language

Use semantic tokens and shared surface recipes for palette and color values. Borderless surfaces are the default. Use borders where they communicate a function. Use contrast and fill for ordinary fields, secondary actions and selection. Light panel secondary actions use a near-white surface. Light floating panels use a muted neutral field surface. Keep meaningful separators, slider thumbs, native control affordances, crop/Canvas object boundaries and the functional 2 px FileDropzone dashed border. The actual file hover, drag and disabled states follow the shared component.

Selected, hover, pressed, editing, error, disabled and keyboard focus are distinct states. Do not use focus-within as selection or add duplicate rings around nested inputs. Keep a clear keyboard focus indicator, including supported forced-colors behavior. Normal text editing uses the established field fill feedback. The Combobox search uses the shared field recipe without a decorative border, including the neutral light floating surface. Error feedback uses the danger surface and associated text. Independent status colors and danger actions do not change with an experimental accent.

## Native elements, icons and motion

Use the common browser-element and internal-scrollbar styles, including text selection, caret, placeholder, autofill, search clear, native file input, progress and textarea resizing. Preserve native behavior and system fallbacks. The shared internal scrollbars use a slim neutral track/thumb treatment. The site's root DocumentScrollDock and specialized QR scroll interaction retain their own ownership. Follow the existing icon library and sizing conventions.

Reuse [shared SCSS motion recipes](../src/styles/motion.module.scss) and existing interaction feedback. Motion's React entry supplies reduced-motion state for [QR artwork](../src/tools/qr-code-generator/QrArtworkControls.tsx) and [Gallery controls](../src/lab/GalleryControls.tsx). The [Canvas Lab](../src/lab/CanvasDemo.tsx) also uses its animation components. Static home reveals use scoped site scripts. Use [Phosphor](../public/licenses/phosphor-icons-MIT.txt) conventions and the existing icon sizes for the control. Keep immediate focus feedback distinct from animated decorative transitions. Menus, nested overlays, focus restoration and Toast pause behavior follow their actual shared primitives. Status feedback distinguishes determinate progress from unknown progress, a spinner from a skeleton, and empty content from an alert.

## Workbench and content

Use the workbench that fits the tool. Form/Batch tools with file intake and genuine settings/actions normally compose the shared file/preview and settings layout (Image Converter is an example), including complete panels and spacing. Include a settings panel when the tool has relevant controls. Text tools use appropriate editor and TextWorkbench composition; Canvas tools preserve actual creative space, object selection, viewport, toolbars and responsive Sheet behavior. Specialist editors and creative controls may retain their own domain-specific layout and color. Responsive changes preserve tool state and the user's current task.

Keep professional syntax highlighting, data/measurement colors, image output, QR artwork, Code Image creation themes and exported Markdown appearance distinct from the application accent. Standard/creative output and file-preview semantics belong to the actual tool. Site pages retain the real static editorial layout, curated discovery and Footer/editorial-link treatments using their own surface styles. Typography and language-dependent fonts follow [Localization](../docs/localization.md).

## Design resources

| Resource | Location |
| --- | --- |
| Semantic theme and base palette | `src/styles/tokens.scss`, `src/styles/_chromatic-palettes.scss` |
| Shared field/control surface | `src/ui/controls.module.scss`, `src/styles/_field-surface.scss` |
| Native visuals and internal scrollbars | `src/styles/_native-elements.scss`, `src/styles/_scrollbars.scss` |
| Shared components and layouts | `src/ui/`, `src/workbench/` |
| Live component demonstrations | DEV `/lab/ui/`, `src/lab/UILab.tsx` |
| Available and Planned component entries | `src/lab/GalleryCatalog.tsx` |
| Tool icon art direction | [Tool icon prompts](../docs/visual/tool-icon-prompts.md) |

Use the Gallery and actual component imports to discover reusable capabilities. Available entries point to shared implementations. Planned entries describe prospective shared capabilities and can reference specialist implementations. Gallery accent experiments remain DEV-only. Production remains Lavender. See [UI primitives](../docs/ui-primitives.md) and [Workbenches](../docs/workbenches.md) for practical composition and boundaries. Actual tokens and component code own exact values, props and supported variants.
