"""Independently parse the generated files and compose R2-C2 evidence images."""
import json
from importlib.metadata import version
from pathlib import Path
from shutil import copyfile
from xml.etree import ElementTree

from PIL import Image, ImageDraw, ImageFont
import zxingcpp

raw = Path(".local/qr-r2-c2")
output = Path("docs/evidence/b13-creative-r2-c2")
ids = ("standard-square", "square", "soft", "cut", "ring", "dsj", "pixel", "planet",
       "dsj-soft", "twin", "bracket", "stamp", "bullseye", "orbit")
names = ("Standard", "Square", "Soft", "Cut", "Ring", "Broken frame", "Pixel", "Planet",
         "Soft broken", "Twin", "Bracket", "Stamp", "Bullseye", "Orbit")
styles = ("standard", "a1", "a1c", "a1p", "r1", "c1", "h1", "g1")
ns = "{http://www.w3.org/2000/svg}"


def load(name):
    return json.loads((raw / name).read_text(encoding="utf-8"))


def decode(image, text):
    barcode = zxingcpp.read_barcode(image.convert("RGB"), formats=zxingcpp.BarcodeFormat.QRCode)
    if barcode is None:
        return {"status": "notFound"}
    return {"status": "pass" if barcode.text == text and barcode.bytes == text.encode() else "mismatch",
            "text": barcode.text, "utf8": barcode.bytes.hex()}


def read_file(case):
    file = raw / case["file"]
    size = case["size"]
    source_format = case["format"]
    assert file.stat().st_size == case["fileBytes"]
    if source_format == "svg":
        root = ElementTree.parse(file).getroot()
        assert root.tag == ns + "svg" and root.get("width") == root.get("height") == str(size)
        assert root.get("viewBox") == f"0 0 {size} {size}"
        allowed = {"svg", "defs", "g", "path", "circle", "rect", "polygon",
                   "clipPath", "linearGradient", "radialGradient", "stop"}
        assert all(el.tag in {ns + tag for tag in allowed} for el in root.iter())
        viewports = list(root.iter(ns + "svg"))[1:]
        if case["finder"] != "standard-square":
            assert len(viewports) == 3 and all(el.get("overflow") == "hidden" for el in viewports)
        else:
            assert not viewports
        for element in root.iter():
            for k, value in element.attrib.items():
                assert k not in {"href", "style"} and not k.startswith("on")
                if value.startswith("url("):
                    assert value in {"url(#body-clip)", "url(#body-paint)"}
        file = raw / case["raster"]
    with Image.open(file) as image:
        assert image.format == ("JPEG" if source_format == "jpeg" else "PNG")
        assert image.size == (size, size)
        return decode(image, case["content"])


report = load("cases.json")
report["decoders"] = {"jsQR": "1.4.0", "ZXing-C++": version("zxing-cpp"), "Pillow": version("pillow")}
for case in report["cases"]:
    assert case["utf8"] == case["content"].encode().hex()
    case["zxing"] = read_file(case)
report["downloads"] = load("downloads.json")
for item in report["downloads"]:
    item["zxing"] = read_file(item)
    assert item["zxing"]["status"] == "pass"
report["reference"] = []
for style in styles[1:]:
    with Image.open(raw / ("reference-" + style + ".png")) as image:
        assert image.size == (2400, 2400)
        report["reference"].append({"style": style, "size": 2400, **decode(image, "https://example.com")})
lab = report["lab"] = load("lab.json")
with Image.open(raw / "lab.png") as image:
    assert image.size == (lab["parameters"]["size"],) * 2
    lab["downloadedPng"] = decode(image, lab["parameters"]["content"])
assert lab["downloadedPng"]["status"] == "pass"
(output / "results.json").write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

defaults = {case["finder"]: case for case in report["cases"] if case["group"] == "finder" and case["format"] == "png"}
preset = {case["style"]: case for case in report["cases"] if case["group"] == "preset" and case["format"] == "png"}


def tile(file, size, crop=None):
    with Image.open(raw / file) as image:
        source = image.convert("RGB")
        if crop is not None:
            source = source.crop(crop)
        return source.resize((size, size), Image.Resampling.NEAREST if crop else Image.Resampling.LANCZOS)


def sheet(filename, title, panels, count, edge):
    margin, cell_width, cell_height = 24, edge + 22, edge + 43
    rows = (len(panels) + count - 1) // count
    canvas = Image.new("RGB", (2 * margin + count * cell_width - 22, 58 + rows * cell_height + 10), "#eff0f3")
    pen = ImageDraw.Draw(canvas)
    pen.text((margin, 14), title, fill="#25232a", font=ImageFont.load_default(size=22))
    for index, (label, picture) in enumerate(panels):
        x, y = margin + index % count * cell_width, 55 + index // count * cell_height
        canvas.paste(picture, (x, y))
        pen.text((x, y + edge + 6), label, fill="#25232a", font=ImageFont.load_default(size=14))
    canvas.save(output / filename, optimize=True)


sheet("finders.png", "Standard and 13 Finder patterns · A1 · ECC M", [
    (name, tile(defaults[id]["file"], 147)) for id, name in zip(ids, names)
], 7, 147)

cropped = []
for id, name in zip(ids, names):
    case = defaults[id]
    modules = 17 + 4 * case["version"]
    module = case["modulePixels"]
    origin = (case["size"] - (modules + 8) * module) // 2 + 4 * module
    lo = origin - module
    hi = origin + 8 * module
    cropped.append((name, tile(case["file"], 147, (lo, lo, hi, hi))))
sheet("finder-details.png", "Finder detail · 7 x 7 geometry and one surrounding module", cropped, 7, 147)

sheet("presets.png", "Standard and seven restored Body / Finder combinations", [
    (("Standard" if style == "standard" else style.upper() + " · " + preset[style]["finder"]), tile(preset[style]["file"], 160)) for style in styles
], 4, 160)

sheet("reference-comparison.png", "Liubai QR prototype (top) and Tool4Furry (bottom)", [
    (style.upper() + " · prototype", tile("reference-" + style + ".png", 147)) for style in styles[1:]
] + [
    (style.upper() + " · current", tile(preset[style]["file"], 147)) for style in styles[1:]
], 7, 147)

for name in ("cn-dark.png", "global-light.png"):
    copyfile(raw / name, output / name)

cases = report["cases"]
print(f'{len(cases)} samples; jsQR {sum(c["scan"] == "pass" for c in cases)}, '
      f'ZXing {sum(c["zxing"]["status"] == "pass" for c in cases)}, '
      f'both {sum(c["scan"] == c["zxing"]["status"] == "pass" for c in cases)}')
