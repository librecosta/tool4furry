"""Read actual Studio downloads through independent XML, Pillow and ZXing-C++ parsers."""

import json
from importlib.metadata import version
from pathlib import Path
from xml.etree import ElementTree

from PIL import Image
import zxingcpp


evidence = Path(__file__).resolve().parent
files = Path(".local/qr-r2-c3-d/studio")
results = json.loads((files / "results.json").read_text(encoding="utf-8"))


def read_qr(path, expected_format, expected_size, content):
    with Image.open(path) as image:
        assert image.format == expected_format, path
        assert image.size == (expected_size, expected_size), path
        result = zxingcpp.read_barcode(
            image.convert("RGB"), formats=zxingcpp.BarcodeFormat.QRCode
        )
        assert result is not None and result.bytes == content.encode("utf-8"), path
        assert result.text == content, path
        return {"format": image.format, "text": result.text, "utf8": result.bytes.hex()}


for workspace in results["workspaces"]:
    for item in workspace["downloads"]:
        size = item["size"]
        if item["format"] == "svg":
            root = ElementTree.parse(files / item["file"]).getroot()
            assert root.tag == "{http://www.w3.org/2000/svg}svg"
            assert root.attrib["width"] == root.attrib["height"] == str(size)
            assert root.attrib["viewBox"] == f"0 0 {size} {size}"
            item["svg"] = {"size": size, "viewBox": root.attrib["viewBox"]}
        image_format = "JPEG" if item["format"] == "jpeg" else "PNG"
        item["zxing"] = read_qr(files / item["raster"], image_format, size, item["content"])

lab = json.loads((files / "lab.json").read_text(encoding="utf-8"))["parameters"]
results["lab"]["download"] = read_qr(files / "lab.png", "PNG", lab["size"], lab["content"])
results["decoders"] = {"Pillow": version("pillow"), "ZXing-C++": version("zxing-cpp")}
(evidence / "studio-results.json").write_text(
    json.dumps(results, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
)
