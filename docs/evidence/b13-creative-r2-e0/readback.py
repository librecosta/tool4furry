"""Independently read the downloaded E0 files and build the functional-pattern comparison."""
import json
from importlib.metadata import version
from pathlib import Path
from xml.etree import ElementTree

from PIL import Image, ImageDraw, ImageFont
import zxingcpp


evidence = Path(__file__).resolve().parent
files = Path(".local/qr-r2-e0/studio")
results = json.loads((files / "results.json").read_text(encoding="utf-8"))
for item in results["desktop"]["downloads"]:
    size = item["size"]
    if item["format"] == "svg":
        root = ElementTree.parse(files / item["file"]).getroot()
        assert root.tag == "{http://www.w3.org/2000/svg}svg"
        assert root.attrib["width"] == root.attrib["height"] == str(size)
        assert root.attrib["viewBox"] == f"0 0 {size} {size}"
    image_format = "JPEG" if item["format"] == "jpeg" else "PNG"
    with Image.open(files / item["raster"]) as image:
        assert image.format == image_format and image.size == (size, size), item
        result = zxingcpp.read_barcode(image.convert("RGB"), formats=zxingcpp.BarcodeFormat.QRCode)
        assert result is not None and result.bytes == item["payload"].encode("utf-8"), item
        assert result.text == item["payload"], item
        item["readback"] = {"format": image.format, "text": result.text, "utf8": result.bytes.hex()}
results["decoders"] = {"Pillow": version("pillow"), "ZXing-C++": version("zxing-cpp")}
(evidence / "browser-results.json").write_text(json.dumps(results, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

left = Image.open(files / "c2-artistic.png").convert("RGB")
right = Image.open(files / "c2-structural.png").convert("RGB")
assert left.size == right.size and left.tobytes() != right.tobytes()
edge = left.width
gutter = 20
top = 66
panel = Image.new("RGB", (edge * 2 + gutter * 3, edge + gutter + top), "#efeff2")
draw = ImageDraw.Draw(panel)
font = ImageFont.load_default(size=17)
draw.text((gutter, 12), "C2 - Version 7 - Timing and alignment only", fill="#292736", font=font)
draw.text((gutter, 39), "Artistic / blended with the halftone", fill="#292736", font=font)
draw.text((edge + gutter * 2, 39), "Standard black and white", fill="#292736", font=font)
panel.paste(left, (gutter, top))
panel.paste(right, (edge + gutter * 2, top))
panel.save(evidence / "c2-functional-patterns.png")
console = "Independent readback passed for all three downloaded files"
print(console)
