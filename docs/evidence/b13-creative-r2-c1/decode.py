"""Verify the recorded files independently and compose the contact sheets."""
import json
from importlib.metadata import version
from pathlib import Path
from xml.etree import ElementTree

from PIL import Image, ImageChops, ImageDraw, ImageFont
import zxingcpp

source = Path(".local/qr-r2-c1")
out = Path("docs/evidence/b13-creative-r2-c1")
styles = ("standard", "a1", "a1c", "a1p", "r1", "c1", "h1", "g1")
names = ("Standard", "A1 Basic square", "A1C Light dots", "A1P Planet dots",
         "R1 Soft squares", "C1 Flow", "H1 Hexagons", "G1 Gradient")
ns = "{http://www.w3.org/2000/svg}"
report = json.loads((source / "cases.json").read_text(encoding="utf-8"))
report["decoders"] = {"jsQR": "1.4.0", "ZXing-C++": version("zxing-cpp"), "Pillow": version("pillow")}

def qr_read(image, text):
    result = zxingcpp.read_barcode(image.convert("RGB"), formats=zxingcpp.BarcodeFormat.QRCode)
    if result is None:
        return {"status": "notFound"}
    status = "pass" if result.text == text and result.bytes == text.encode() else "mismatch"
    return {"status": status, "text": result.text, "utf8": result.bytes.hex()}

for case in report["cases"]:
    expected = case["content"]
    assert case["expectedUtf8"] == expected.encode().hex()
    size = case["size"]
    case["effectiveModulePixels"] = round(case["modulePixels"] * size / case.get("fromSize", size), 3)
    actual = source / case["file"]
    assert actual.stat().st_size == case["fileBytes"]
    if case["format"] == "svg":
        root = ElementTree.parse(actual).getroot()
        assert root.tag == ns + "svg"
        assert root.get("width") == root.get("height") == str(size)
        assert root.get("viewBox") == f"0 0 {size} {size}"
        allowed = {"svg", "defs", "g", "path", "circle", "rect", "polygon", "clipPath", "linearGradient", "radialGradient", "stop"}
        assert {element.tag.removeprefix(ns) for element in root.iter()} <= allowed
        actual = source / case["raster"]
    with Image.open(actual) as image:
        assert image.size == (size, size)
        assert image.format == ("JPEG" if case["format"] == "jpeg" else "PNG")
        case["zxing"] = qr_read(image, expected)

for item in report["downloads"]:
    actual = source / item["file"]
    assert actual.stat().st_size == item["fileBytes"]
    root = ElementTree.parse(actual).getroot()
    assert root.get("viewBox") == f'0 0 {item["size"]} {item["size"]}'
    with Image.open(source / item["raster"]) as image:
        assert image.size == (item["size"],) * 2
        item["zxing"] = qr_read(image, item["content"])
    assert item["zxing"]["status"] == "pass"

report["reference"] = []
for style in styles[1:]:
    with Image.open(source / ("reference-" + style + ".png")) as image:
        assert image.size == (2400, 2400)
        report["reference"].append({"style": style, "size": 2400, **qr_read(image, "https://example.com")})

lab = json.loads((source / "lab.json").read_text(encoding="utf-8"))
with Image.open(source / "lab.png") as image:
    assert image.size == (lab["parameters"]["size"],) * 2
    lab["downloadedPng"] = qr_read(image, lab["parameters"]["content"])
assert lab["downloadedPng"]["status"] == "pass"
report["lab"] = lab
(out / "results.json").write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

def font(size):
    return ImageFont.load_default(size=size)

def tile(image, box=190, filter=Image.Resampling.LANCZOS):
    return image.convert("RGB").resize((box, box), filter)

def open_tile(name, box=190):
    with Image.open(source / name) as image:
        return tile(image, box)

def sheet(title, panels, columns, box=190):
    spacing = 14
    cell_w = box + spacing * 2
    cell_h = box + 40
    margin = 20
    rows = (len(panels) + columns - 1) // columns
    canvas = Image.new("RGB", (columns * cell_w + 2 * margin, rows * cell_h + 62), "#EFF0F3")
    draw = ImageDraw.Draw(canvas)
    draw.text((margin + spacing, 17), title, fill="#25232A", font=font(22))
    for index, (label, picture) in enumerate(panels):
        x = margin + (index % columns) * cell_w + spacing
        y = 53 + (index // columns) * cell_h
        canvas.paste(picture, (x, y))
        draw.text((x, y + box + 7), label, fill="#25232A", font=font(14))
    return canvas

panels = [(title, open_tile(style + "-default-513.png")) for title, style in zip(names, styles)]
sheet("Standard and seven research candidates", panels, 4).save(out / "contact-sheet.png", optimize=True)

box = 146
before = [(code.upper() + " Prototype", open_tile("reference-" + code + ".png", box)) for code in styles[1:]]
after = [(code.upper() + " Tool4Furry", open_tile(code + "-default-513.png", box)) for code in styles[1:]]
sheet("Liubai QR 2400 px reference and Tool4Furry 513 px output", before + after, 7, box).save(out / "reference-comparison.png", optimize=True)

def overflow_panels(style):
    raw = Image.open(source / (style + "-body-raw.png")).convert("RGB")
    guarded = Image.open(source / (style + "-body-protected.png")).convert("RGB")
    delta = ImageChops.difference(raw, guarded).convert("L")
    crop_size = 84
    # Choose a patch with the most changed pixels and reuse that exact patch.
    options = [(x, y, x + crop_size, y + crop_size) for x in range(48, raw.width - crop_size - 48, 21)
               for y in range(48, raw.height - crop_size - 48, 21)]
    crop = max(options, key=lambda box: sum(delta.crop(box).get_flattened_data()))
    guard = style.upper()
    return [(guard + " clip off (probe)", tile(raw.crop(crop), filter=Image.Resampling.NEAREST)),
            (guard + " clip on", tile(guarded.crop(crop), filter=Image.Resampling.NEAREST))]

details = [
    ("A1 Square", "a1-default-513.png"),
    ("A1 Circle", "a1-circle-513.png"),
    ("A1P Reference seed", "a1p-default-513.png"),
    ("A1P Seed 42", "a1p-seed-42-513.png"),
    ("G1 Linear per shape", "g1-default-513.png"),
    ("G1 Linear whole symbol", "g1-linear-symbol-513.png"),
    ("G1 Radial per shape", "g1-radial-primitive-513.png"),
    ("G1 Radial whole symbol", "g1-radial-symbol-513.png"),
]
sheet("Geometry, random seed and gradient spaces", [(label, open_tile(filename)) for label, filename in details], 4).save(out / "details.png", optimize=True)
sheet("Body-only clips at the same coordinates", overflow_panels("c1") + overflow_panels("h1"), 4).save(out / "geometry-protection.png", optimize=True)

for style in styles:
    rows = [case for case in report["cases"] if case["style"] == style]
    print(style, "files", len(rows), "jsQR", sum(case["scan"] == "pass" for case in rows),
          "ZXing-C++", sum(case["zxing"]["status"] == "pass" for case in rows))
