"""Split the complete Inferno edition into individual canto files and a manifest."""
import argparse
import json
from pathlib import Path

p = argparse.ArgumentParser()
p.add_argument("edition", type=Path)
p.add_argument("output", type=Path)
args = p.parse_args()
book = json.loads(args.edition.read_text(encoding="utf-8"))
assert [c["number"] for c in book["chapters"]] == list(range(1, 35))
args.output.mkdir(parents=True, exist_ok=True)
def write(name, obj):
    (args.output / name).write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")

manifest = {k: v for k, v in book.items() if k != "chapters"}
manifest.update(layout="split", chapters=[])
for canto in book["chapters"]:
    name = f'canto-{canto["number"]:02d}.json'
    write(name, canto)
    manifest["chapters"].append({**{k: v for k, v in canto.items() if k != "items"}, "file": name})
write("manifest.json", manifest)

restored = {k: v for k, v in manifest.items() if k not in ("layout", "chapters")}
restored["chapters"] = [json.loads((args.output / c["file"]).read_text(encoding="utf-8")) for c in manifest["chapters"]]
assert restored == book, "Split data differs from the original edition"
print("Wrote 34 cantos and manifest; verified lossless reconstruction.")
