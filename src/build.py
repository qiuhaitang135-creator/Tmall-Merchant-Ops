"""Create a standalone dashboard for GitHub Pages and offline use."""

from pathlib import Path
from html import escape
import json

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "src/web"


def build():
    data = json.loads((ROOT / "data/metrics.json").read_text(encoding="utf-8-sig"))
    if set(data["periods"]) != {"1028", "1104", "1111"}:
        raise ValueError("Expected three Tmall validation windows")
    payload = json.dumps(
        data, ensure_ascii=False, allow_nan=False, separators=(",", ":")
    ).replace("<", r"\u003c")
    markup = (WEB / "template.html").read_text(encoding="utf8")
    license_text = (
        escape((ROOT / "LICENSE.md").read_text(encoding="utf8"), quote=False)
        .replace(chr(96), "&#96;")
        .replace("$", "&#36;")
    )
    script = (
        (WEB / "app.js").read_text(encoding="utf8").replace("__LICENSE__", license_text)
    )
    markup = (
        markup.replace("__APP__", script)
        .replace("__CSS__", (WEB / "style.css").read_text(encoding="utf8"))
        .replace("__DATA__", payload)
    )
    target = ROOT / "docs/index.html"
    target.parent.mkdir(exist_ok=True)
    target.write_text(markup, encoding="utf8", newline="\n")


if __name__ == "__main__":
    build()
