# UI primitives

Shared controls are in [`src/ui/`](../src/ui/). Explore their actual variants and composition in the DEV [Gallery source](../src/lab/UILab.tsx) at `/lab/ui/`. Use [Design](../.agents/design.md) for visual intent. Prop types and fixtures stay with their implementation.

## Actions, fields and selection

- Use [Button and IconButton](../src/ui/Button.tsx) for commands. An icon-only action needs an accessible name. Give busy controls the real loading state. Selected, pressed and keyboard focus each have their own feedback.
- Use `size="compact"` for dense toolbars. Compact IconButton is square by default. A toolbar can set `--t4f-compact-button-height`, `--t4f-compact-icon-width` and `--t4f-compact-icon-padding` for responsive geometry, including larger touch targets or space for labels.
- Use Tabs for panel navigation, [SegmentedControl](../src/ui/SegmentedControl.tsx) for a small set of options, [RadioGroupField](../src/ui/RadioGroupField.tsx) for one choice from alternatives, [CheckboxField](../src/ui/CheckboxField.tsx) for independent selection, and [SwitchField](../src/ui/SwitchField.tsx) for an immediately applied setting.
- Use `CheckboxControl` from [CheckboxField](../src/ui/CheckboxField.tsx) when a composite layout, such as a thumbnail grid, positions its own checkbox. Provide an accessible name for each item.
- Use `layout="fill"` on SegmentedControl for equal-width choices across a panel. Combine it with `density="compact"` for dense settings. Use `density="compact"` on SliderField for a shorter interaction area in dense settings. Use `zeroOrigin` when a signed adjustment fills from its neutral point.
- Use [TextField and TextArea](../src/ui/TextField.tsx), [NumberStepper](../src/ui/NumberStepper.tsx), [SliderField](../src/ui/SliderField.tsx), [SelectField](../src/ui/SelectField.tsx) and [date/time fields](../src/ui/date-time/) for their respective controlled values. Retain editable text where the component allows unfinished input. Associate errors and help with the field and keep locale/timezone computation in the tool.
- [ComboboxField](../src/ui/ComboboxField.tsx) keeps search text separate from the selected value. Its search field uses the neutral filled surface for a floating panel. [Disclosure](../src/ui/Disclosure.tsx) supports preserving mounted content and draft state when collapsed.
- [HexColorPicker](../src/ui/color-picker/HexColorPicker.tsx) and the shared color-picker CSS provide a common input surface. Tools still own output color, sampling, opacity and destination-specific edits.

## Overlays and feedback

[ActionMenu](../src/ui/ActionMenu.tsx) and its context variant share the menu recipe. Keep the invoking control and restore focus across nested overlays. Dialog, Tooltip, [ConfirmDialog](../src/ui/ConfirmDialog.tsx) and [FilePreviewDialog](../src/ui/FilePreviewDialog.tsx) use existing overlay/portal conventions. A confirmation dialog is for an action requiring a decision.

Use [Progress](../src/ui/Progress.tsx) for measurable or indeterminate work, and [Meter](../src/ui/Meter.tsx) for a value in a known range. FileTaskList and File Hash use compact progress. A [Spinner](../src/ui/Spinner.tsx) signals activity, and a [Skeleton](../src/ui/Skeleton.tsx) reserves space for pending content. [EmptyState](../src/ui/EmptyState.tsx) can offer an action; [InlineAlert](../src/ui/InlineAlert.tsx) conveys a lasting message. [Toast](../src/ui/Toast.tsx) delivers transient feedback and retains the existing reading and interaction pause behavior. Its stack is a transparent positioning surface for individual cards.

Use [Seek Bar](../src/ui/SeekBar.tsx) to seek in media and [Media Range Timeline](../src/ui/MediaRangeTimeline.tsx) for a draggable playback position and clip range. Provide the timeline frames, time limits and callbacks from the consuming workbench.

The [native-element styles](../src/styles/_native-elements.scss) and [scrollbar recipe](../src/styles/_scrollbars.scss) preserve native inputs, text selection, keyboard visibility, forced colors and motion preferences. Focus stays visible when a popup opens, and feedback remains understandable with animation reduced. The root DocumentScrollDock has separate [site ownership](site-and-discovery.md).

## File interactions

[FileDropzone](../src/ui/FileDropzone.tsx) keeps its functional dashed boundary, keyboard access and disabled and drag feedback. Intake can accept valid files and report rejected files from the same selection. Tool code owns processing and limits. [FileTaskList](../src/ui/FileTaskList.tsx) displays caller-provided state and actions. Preview components consume caller-provided URLs. The tool owns File/Blob/URL creation, replacement and disposal. See [Workbench composition](workbenches.md) and [image resource ownership](../contracts/image-processing.md#tasks-delivery-and-resources).

A secondary image slot can use `appearance="condensed"` for a shorter vertical FileDropzone. Use [CreativeAssetPicker](../src/ui/creative-assets/CreativeAssetPicker.tsx) for the shared local and catalog image picker.

## Workbench patterns

[ComparisonDivider](../src/ui/ComparisonDivider.tsx) adds a pointer- and keyboard-operable divider to a positioned viewport. The workbench supplies the CSS-pixel frame, viewport dimensions, labels and split percentage and renders both sides.

[CanvasToolButton](../src/tools/image/CanvasToolButton.tsx) pairs compact IconButton feedback with a named Tooltip and optional keyboard hint. The [image preview recipes](../src/styles/_image-preview.scss) share checkerboard tiles and brush outlines. Each editor supplies its palette, tool placement and callbacks. The Gallery shows these viewing controls through the production ImagePreviewViewport.

Gallery Catalog references the Background Remover [color swatches](../src/tools/background-remover/BackgroundControls.tsx) and [shortcut help](../src/tools/background-remover/KeyboardShortcuts.tsx) as existing tool patterns.
