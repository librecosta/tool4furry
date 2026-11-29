"""Read the Chromium output independently and assemble the engine evidence images."""
import json
from importlib.metadata import version
from pathlib import Path
from xml.etree import ElementTree

from PIL import Image, ImageDraw, ImageFont
import zxingcpp

RAW = Path(".local/qr-r2-c3-d/engines")
OUTPUT = Path("docs/evidence/b13-creative-r2-c3-d")
NS = "{http://www.w3.org/2000/svg}"

STYLE_NAMES = {
    "standard": "Standard", "a1": "A1 · Basic square", "a1c": "A1C · Light dots",
    "a1p": "A1P · Planet dots", "r1": "R1 · Soft squares", "c1": "C1 · Flow",
    "h1": "H1 · Hexagons", "a2": "A2 · Lines", "sp1": "SP1 · Composition",
    "c2": "C2 · Image halftone", "g1": "G1 · Gradient",
}
LINE_NAMES = {
    "horizontal": "Horizontal", "vertical": "Vertical", "interlock": "Interlock",
    "radial": "Radial", "tl-br": "Diagonal down", "tr-bl": "Diagonal up", "cross": "Cross",
}


def check_svg(file, size):
    root = ElementTree.parse(file).getroot()
    assert root.tag == NS + "svg"
    assert root.get("width") == root.get("height") == str(size)
    assert root.get("viewBox") == f"0 0 {size} {size}"
    allowed = {NS + tag for tag in ("svg", "defs", "g", "path", "circle", "rect", "line", "polygon",
                                     "clipPath", "linearGradient", "radialGradient", "stop")}
    for element in root.iter():
        assert element.tag in allowed
        for name, value in element.attrib.items():
            assert not name.endswith("href") and name != "style" and not name.startswith("on")
            if "url(" in value:
                assert value in {"url(#body-clip)", "url(#body-paint)"}


def decode(case):
    path = RAW / case["file"]
    size = case["size"]
    text = case["content"]
    assert path.stat().st_size == case["fileBytes"]
    assert case["utf8"] == text.encode().hex()
    if case["format"] == "svg":
        check_svg(path, size)
        path = RAW / case["raster"]
    with Image.open(path) as image:
        assert image.size == (size, size)
        assert image.format == ("JPEG" if case["format"] == "jpeg" else "PNG")
        barcode = zxingcpp.read_barcode(image.convert("RGB"), formats=zxingcpp.BarcodeFormat.QRCode)
    if barcode is None:
        return {"status": "notFound"}
    return {
        "status": "pass" if barcode.text == text and barcode.bytes == text.encode() else "mismatch",
        "text": barcode.text,
        "utf8": barcode.bytes.hex(),
    }


def tile(case, edge, box=None):
    with Image.open(RAW / case["file"]) as image:
        source = image.convert("RGB")
        if box:
            origin, scale = case["matrixStart"], case["modulePixels"]
            center_x = box["x"] + box["width"] / 2
            center_y = box["y"] + box["height"] / 2
            span = max(5, box["width"] + 1, box["height"] + 1) / 2
            x_from = round(origin + (center_x - span) * scale)
            y_from = round(origin + (center_y - span) * scale)
            crop_edge = round(2 * span * scale)
            x_from = max(0, min(source.width - crop_edge, x_from))
            y_from = max(0, min(source.height - crop_edge, y_from))
            source = source.crop((x_from, y_from, x_from + crop_edge, y_from + crop_edge))
        return source.resize((edge, edge), Image.Resampling.NEAREST if box else Image.Resampling.LANCZOS)


def sheet(filename, title, panels, columns, edge):
    margin, gap, caption = 20, 12, 29
    rows = (len(panels) + columns - 1) // columns
    canvas = Image.new("RGB", (2 * margin + columns * (edge + gap) - gap,
                               66 + rows * (edge + caption)), "#f0eff3")
    draw = ImageDraw.Draw(canvas)
    draw.text((margin, 15), title, fill="#24222b", font=ImageFont.load_default(size=22))
    for index, (label, picture) in enumerate(panels):
        x = margin + index % columns * (edge + gap)
        y = 52 + index // columns * (edge + caption)
        canvas.paste(picture, (x, y))
        draw.text((x, y + edge + 6), label, fill="#24222b", font=ImageFont.load_default(size=15))
    canvas.save(OUTPUT / filename, optimize=True)


report = json.loads((RAW / "cases.json").read_text(encoding="utf-8"))
report["decoders"] = {"jsQR": "1.4.0", "ZXing-C++": version("zxing-cpp"), "Pillow": version("pillow")}
cases = report["cases"]
for case in cases:
    case["zxing"] = decode(case)
(OUTPUT / "engine-results.json").write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

styles = {case["id"]: case for case in cases if case["group"] == "style"}
lines = {case["id"]: case for case in cases if case["group"] == "line"}
images = {case["id"]: case for case in cases if case["group"] == "image"}
assert set(styles) == set(STYLE_NAMES) and set(lines) == set(LINE_NAMES)
sheet("styles.png", "Standard and ten creative styles · https://example.com",
      [(name, tile(styles[style], 170)) for style, name in STYLE_NAMES.items()], 4, 170)
sheet("a2-lines.png", "A2 · Seven line algorithms · Soft Finder · ECC M",
      [(name, tile(lines[line], 170)) for line, name in LINE_NAMES.items()], 4, 170)

composition = styles["sp1"]
boxes = composition["details"]["sp1"]
assert set(boxes) == {"cross", "red", "yellow"}
sheet("sp1-c2-details.png", "SP1 geometry details and C2 image sources", [
    ("SP1 · Blue X", tile(composition, 188, boxes["cross"])),
    ("SP1 · Vertical red bar", tile(composition, 188, boxes["red"])),
    ("SP1 · Horizontal yellow bar", tile(composition, 188, boxes["yellow"])),
    ("C2 · Procedural mountains", tile(styles["c2"], 188)),
    ("C2 · Shared Crimson Aurora", tile(images["shared-image"], 188)),
    ("C2 · Local Rocky Coast", tile(images["local-image"], 188)),
], 3, 188)
print(f'{len(cases)} actual files; jsQR {sum(c["jsqr"] == "pass" for c in cases)}, '
      f'ZXing-C++ {sum(c["zxing"]["status"] == "pass" for c in cases)}, '
      f'both {sum(c["jsqr"] == c["zxing"]["status"] == "pass" for c in cases)}')
for case in cases:
    print(case["file"], case["jsqr"], case["zxing"]["status"])
