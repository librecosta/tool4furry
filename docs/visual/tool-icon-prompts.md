# Tool icon prompts

This guide preserves the maintainer's original approved pixel-art prompts. Use the prompt for its named tool. Palette, subject and negative requirements are specific to each icon.

## Art direction and delivery

Use a strict 32×32 logical grid with hard pixel edges, one centered silhouette, and at least three logical pixels of transparent padding. The original art direction uses flat colors, simple stepped shading, a dark one-pixel outline and a compact palette. Export a transparent RGBA PNG at native size and an exact 4× nearest-neighbor enlargement at 128×128. Verify that each 4×4 block in the larger image equals its assigned source pixel, including alpha. Keep approved image bytes intact. Recover a missing 32px original from an enlargement only when the exact 4× grid holds.

[The icon map](../../src/site/tool-icons.ts) links tool IDs to [source image assets](../../src/assets/tool-icons/). Use `<tool-id>-32.png` and `<tool-id>-128.png` for new matching pairs. See [Design](../../.agents/design.md) for the application icon context.

## Original prompts

### Image Resize & Crop

```text
Create a handcrafted pixel-art icon representing IMAGE RESIZING AND CROPPING for a creative software toolbox.

PIXEL GRID AND OUTPUT:
- Design the artwork on a strict 32 × 32 logical pixel grid.
- Each logical pixel must be a solid square of uniform size.
- Export as a 128 × 128 PNG by scaling the original grid exactly 4× using nearest-neighbor interpolation.
- Preserve hard pixel edges. No anti-aliasing, blurred edges, subpixel details, or smooth vector curves.
- Every visible edge and detail must align with the original 32 × 32 grid.

SUBJECT:
Depict a compact crop-and-resize tool icon. The image should clearly communicate cropping and resizing in a single cohesive object.
You may use a small picture thumbnail, a cropping frame, corner crop marks, resize handles, or a diagonal resize arrow.
The cropping frame or crop corners should be the dominant visual cue.
The final object should feel like one unified icon rather than multiple separate symbols.

COMPOSITION:
- Exactly one cohesive icon composition.
- Main subject occupies approximately 70–75% of the logical canvas.
- Centered, with at least 3 logical pixels of transparent padding on all sides.
- Strong silhouette readable at 32 × 32 resolution.

ART DIRECTION:
- Classic handcrafted 2D pixel-art icon.
- Flat colors with simple stepped shading.
- Use a compact, harmonious palette with roughly 8–12 distinct colors.
- Consistent 1-logical-pixel dark outline.
- Give the icon its own distinctive color identity appropriate for a creative tool.
- Preserve a tasteful, charming, and slightly playful feel, while remaining clean and professional.
- No gradients, dithering, or smooth lighting.

BACKGROUND:
True transparent alpha background (RGBA PNG).
No colored backdrop, tile, frame, floor, scenery, checkerboard pattern, or cast shadow.

Do not include text, letters, labels, interface panels, watermarks, or decorative particles.

The final result must look like authentic hand-placed pixel art, not a downsampled digital illustration.
```

### Palette Extractor

```text
Create a handcrafted pixel-art icon representing COLOR PALETTE EXTRACTION for a creative software toolbox.

PIXEL GRID AND OUTPUT:
- Design the artwork on a strict 32 × 32 logical pixel grid.
- Each logical pixel must be a solid square of uniform size.
- Export as a 128 × 128 PNG by scaling the original grid exactly 4× using nearest-neighbor interpolation.
- Preserve hard pixel edges. No anti-aliasing, blurred edges, subpixel details, or smooth vector curves.
- Every visible edge and detail must align with the original 32 × 32 grid.

SUBJECT:
Depict a compact color-extraction icon. The image should clearly communicate selecting or extracting colors.
You may use an eyedropper, a color swatch strip, a small palette, or a droplet touching a color chip.
The eyedropper or sampling action should be the dominant visual feature.
Keep the composition compact and unified, not like a scattered set of separate objects.

COMPOSITION:
- Exactly one cohesive icon composition.
- Main subject occupies approximately 70–75% of the logical canvas.
- Centered, with at least 3 logical pixels of transparent padding on all sides.
- Strong silhouette readable at 32 × 32 resolution.

ART DIRECTION:
- Classic handcrafted 2D pixel-art icon.
- Flat colors with simple stepped shading.
- Use a compact, harmonious palette with roughly 8–12 distinct colors.
- Consistent 1-logical-pixel dark outline.
- This icon may use a more colorful palette than the others, while still feeling tasteful and controlled.
- Preserve a creative, charming, and polished feeling.
- No gradients, dithering, or smooth lighting.

BACKGROUND:
True transparent alpha background (RGBA PNG).
No colored backdrop, tile, frame, floor, scenery, checkerboard pattern, or cast shadow.

Do not include text, letters, labels, interface panels, watermarks, or decorative particles.

The final result must look like authentic hand-placed pixel art, not a downsampled digital illustration.
```

### Image Compressor

```text
Create a handcrafted pixel-art icon representing IMAGE COMPRESSION for a creative software toolbox.

PIXEL GRID AND OUTPUT:
- Design the artwork on a strict 32 × 32 logical pixel grid.
- Each logical pixel must be a solid square of uniform size.
- Export as a 128 × 128 PNG by scaling the original grid exactly 4× using nearest-neighbor interpolation.
- Preserve hard pixel edges. No anti-aliasing, blurred edges, subpixel details, or smooth vector curves.
- Every visible edge and detail must align with the original 32 × 32 grid.

SUBJECT:
Depict a compact image-compression icon. The image should clearly communicate reducing image size or compressing an image.
You may use a picture thumbnail being pressed inward, bold inward arrows, a tightened frame, or another clear visual metaphor for compression.
Avoid symbols that suggest format conversion, cropping, archiving, or ZIP packaging.
The composition should read as a single unified object with a strong silhouette.

COMPOSITION:
- Exactly one cohesive icon composition.
- Main subject occupies approximately 70–75% of the logical canvas.
- Centered, with at least 3 logical pixels of transparent padding on all sides.
- Strong silhouette readable at 32 × 32 resolution.

ART DIRECTION:
- Classic handcrafted 2D pixel-art icon.
- Flat colors with simple stepped shading.
- Use a compact, harmonious palette with roughly 8–12 distinct colors.
- Consistent 1-logical-pixel dark outline.
- Give the icon a distinct and memorable color identity while keeping it elegant and controlled.
- The mood should feel practical, crisp, and tool-like, with a little visual charm.
- No gradients, dithering, or smooth lighting.

BACKGROUND:
True transparent alpha background (RGBA PNG).
No colored backdrop, tile, frame, floor, scenery, checkerboard pattern, or cast shadow.

Do not include text, letters, labels, interface panels, watermarks, or decorative particles.

The final result must look like authentic hand-placed pixel art, not a downsampled digital illustration.
```

### Comic Page Organizer

```text
Create a handcrafted pixel-art icon representing COMIC PAGE ORGANIZATION for a creative software toolbox.

PIXEL GRID AND OUTPUT:
- Design the artwork on a strict 32 × 32 logical pixel grid.
- Each logical pixel must be a solid square of uniform size.
- Export as a 128 × 128 PNG by scaling the original grid exactly 4× using nearest-neighbor interpolation.
- Preserve hard pixel edges. No anti-aliasing, blurred edges, subpixel details, or smooth vector curves.
- Every visible edge and detail must align with the original 32 × 32 grid.

SUBJECT:
Depict a compact icon for organizing comic pages.
You may use stacked pages, slightly staggered illustrated sheets, a page sequence motif, or layered comic pages with simple panel divisions.
The subject should clearly suggest multiple pages arranged in order.
Do not add text, numbers, file labels, or overly complex comic drawings.
Keep the page stack compact, clear, and readable as a single icon object.

COMPOSITION:
- Exactly one cohesive icon composition.
- Main subject occupies approximately 70–75% of the logical canvas.
- Centered, with at least 3 logical pixels of transparent padding on all sides.
- Strong silhouette readable at 32 × 32 resolution.

ART DIRECTION:
- Classic handcrafted 2D pixel-art icon.
- Flat colors with simple stepped shading.
- Use a compact, harmonious palette with roughly 8–12 distinct colors.
- Consistent 1-logical-pixel dark outline.
- Give the icon its own distinct visual identity; paper-like tones, print-inspired accents, or playful comic-like color hints are welcome if tasteful.
- Preserve a tidy, creative, and slightly whimsical feel.
- No gradients, dithering, or smooth lighting.

BACKGROUND:
True transparent alpha background (RGBA PNG).
No colored backdrop, tile, frame, floor, scenery, checkerboard pattern, or cast shadow.

Do not include text, letters, labels, interface panels, watermarks, or decorative particles.

The final result must look like authentic hand-placed pixel art, not a downsampled digital illustration.
```

### Image Watermark

```text
Create a handcrafted pixel-art icon representing IMAGE WATERMARKING for a creative software toolbox.

PIXEL GRID AND OUTPUT:
- Design the artwork on a strict 32 × 32 logical pixel grid.
- Each logical pixel must be a solid square of uniform size.
- Export as a 128 × 128 PNG by scaling the original grid exactly 4× using nearest-neighbor interpolation.
- Preserve hard pixel edges. No anti-aliasing, blurred edges, subpixel details, or smooth vector curves.
- Every visible edge and detail must align with the original 32 × 32 grid.

SUBJECT:
Depict a compact watermarking icon.
You may use a picture thumbnail combined with a stamp, seal, overlay mark, translucent emblem, or another clear visual metaphor for applying a watermark.
The stamp or overlay action should be immediately understandable.
Avoid using letters, copyright symbols, or literal text as the watermark.
The result should feel like one cohesive icon rather than two unrelated objects.

COMPOSITION:
- Exactly one cohesive icon composition.
- Main subject occupies approximately 70–75% of the logical canvas.
- Centered, with at least 3 logical pixels of transparent padding on all sides.
- Strong silhouette readable at 32 × 32 resolution.

ART DIRECTION:
- Classic handcrafted 2D pixel-art icon.
- Flat colors with simple stepped shading.
- Use a compact, harmonious palette with roughly 8–12 distinct colors.
- Consistent 1-logical-pixel dark outline.
- Give the icon a distinct color identity that feels clear, elegant, and slightly expressive.
- Preserve a clean and creative mood, with a subtle handcrafted charm.
- No gradients, dithering, or smooth lighting.

BACKGROUND:
True transparent alpha background (RGBA PNG).
No colored backdrop, tile, frame, floor, scenery, checkerboard pattern, or cast shadow.

Do not include text, letters, labels, interface panels, generator signatures, or decorative particles.

The final result must look like authentic hand-placed pixel art, not a downsampled digital illustration.
```

### EXIF Metadata

```text
Create a handcrafted pixel-art icon representing IMAGE METADATA for a creative software toolbox.

PIXEL GRID AND OUTPUT:
- Design the artwork on a strict 32 × 32 logical pixel grid.
- Each logical pixel must be a solid square of uniform size.
- Export as a 128 × 128 PNG by scaling the original grid exactly 4× using nearest-neighbor interpolation.
- Preserve hard pixel edges. No anti-aliasing, blurred edges, subpixel details, or smooth vector curves.
- Every visible edge and detail must align with the original 32 × 32 grid.

SUBJECT:
Depict a compact image-metadata icon.
You may use a picture thumbnail combined with a small information tag, a structured data label, a clipped note, or another clear visual metaphor for image information.
The image element should remain the primary object, while the metadata tag should be clearly visible and integrated into the same silhouette.
The metadata should be suggested through tiny blocks, dots, short lines, or tag-like structure, but never actual readable text.

COMPOSITION:
- Exactly one cohesive icon composition.
- Main subject occupies approximately 70–75% of the logical canvas.
- Centered, with at least 3 logical pixels of transparent padding on all sides.
- Strong silhouette readable at 32 × 32 resolution.

ART DIRECTION:
- Classic handcrafted 2D pixel-art icon.
- Flat colors with simple stepped shading.
- Use a compact, harmonious palette with roughly 8–12 distinct colors.
- Consistent 1-logical-pixel dark outline.
- Give the icon its own distinct color character while keeping the palette balanced and tasteful.
- The result should feel neat, structured, and tool-like, while still charming and visually appealing.
- No gradients, dithering, or smooth lighting.

BACKGROUND:
True transparent alpha background (RGBA PNG).
No colored backdrop, tile, frame, floor, scenery, checkerboard pattern, or cast shadow.

Do not include text, letters, labels, interface panels, watermarks, magnifying glasses, or decorative particles.

The final result must look like authentic hand-placed pixel art, not a downsampled digital illustration.
```
