# Workbenches

[ToolPageFrame](../src/tools/ToolPageFrame.tsx) supplies shared navigation and page framing, including immersive placement. [WorkbenchShell](../src/workbench/WorkbenchShell.tsx) owns layout, slots, panels and focus. The tool owns files, editable settings, task queues, export results and their lifecycle. Keep one editing state through resizing, overlay changes and mobile/desktop transitions.

## Form and Batch

Use the shared [file and settings layout](../src/workbench/form-tool-layout.module.scss) and [recipes](../src/styles/_workbench-recipes.scss) when file intake and substantive settings or actions are both present. Image Converter is a live example. Compose the intake/preview/list, complete settings surface, controls and actions. The file-first order flows into a narrow single-column layout. A form with no meaningful settings needs no settings panel. Quick and advanced controls can share one committed setting model while keeping incomplete field text or drafts local to the editor.

Use the [file primitives](ui-primitives.md#file-interactions) for display and interaction. A source thumbnail may outlive a dialog. A ready output preview represents the current validated result. Dispose of URLs and image resources when their real owner retires them. Resize & Crop also owns the crop rectangle, zoom, keyboard and gesture interaction in [its crop editor](../src/tools/image-resize-crop/CropEditor.tsx). [Image processing](image-processing.md) covers coordinate and export semantics.

## Canvas and specialist workspaces

Canvas uses a fixed viewport and layered tools, previews and inspectors. Its responsive Sheet and fullscreen overlays share the same tool instance and appropriate popup host. Keep focus return, object selection, native escape behavior and editing state when an inspector moves. Palette uses temporary sample/color state and an output composition. QR and Code Image own their creative model, Canvas art and file generation. SVG owns its split editor/preview layout. Regex, UUID, waveform and video controls retain specialized data and interaction. Use the live [Canvas Lab](../src/lab/CanvasDemo.tsx) and [Workbench tests](../tests/workbench.test.tsx) to check the common mechanics.

## Text and date/time

[TextEditor](../src/ui/text-editor/TextEditor.tsx) owns CodeMirror lifecycle, selection, history and controlled updates. [TextEditorPane](../src/ui/text-editor/TextEditorPane.tsx) owns editor framing, actions and status. [TextWorkbench](../src/ui/text-editor/TextWorkbench.tsx) composes text input/result and rule areas. Scoped CodeMirror editor styles use the existing tokens. Outer workbench styling remains scoped SCSS, and language extensions and notices follow the importing tools. Simpler fields can use ordinary TextField/TextArea.

[Date/time pickers](../src/ui/date-time/) own editable fields, allowable input shapes and picker feedback. Timestamp, timezone, DST and any structured payload rules remain with the tool. Tool documentation and FAQ render outside the working tool state through the [static page model](site-and-discovery.md#routes-and-discovery).
