"""Independently decode the actual Chromium downloads with Pillow and ZXing-C++."""
import json
from pathlib import Path
from xml.etree import ElementTree

from PIL import Image
import zxingcpp

root = Path(".local/qr-r2-b/browser")
browser = json.loads((root / "browser.json").read_text(encoding="utf-8"))
results = []
for record in browser["records"]:
    size = record["size"]
    actual = root / record["file"]
    if record["format"] == "svg":
        xml = ElementTree.parse(actual).getroot()
        assert xml.tag == "{http://www.w3.org/2000/svg}svg"
        assert xml.attrib["width"] == xml.attrib["height"] == str(size)
        assert xml.attrib["viewBox"] == f"0 0 {size} {size}"
        assert {e.tag.rsplit("}", 1)[1] for e in xml.iter()} == {"svg", "rect", "g", "path"}
    with Image.open(root / (record.get("raster") or record["file"])) as image:
        assert image.size == (size, size)
        assert image.format == ("JPEG" if record["format"] == "jpeg" else "PNG")
        result = zxingcpp.read_barcode(image.convert("RGB"), formats=zxingcpp.BarcodeFormat.QRCode)
    matched = bool(result and result.text == record["content"] and result.bytes.hex() == record["expectedUtf8"])
    results.append({
        "id": record["id"], "size": size, "format": record["format"], "bytes": actual.stat().st_size,
        "text": result.text if result else None, "decodedHex": result.bytes.hex() if result else None,
        "matched": matched,
    })
(root / "zxing.json").write_text(json.dumps(results, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"ZXing-C++ matched {sum(sample['matched'] for sample in results)}/{len(results)} files.")
if not all(sample["matched"] for sample in results):
    print([sample["id"] for sample in results if not sample["matched"]])
    raise SystemExit(1)
