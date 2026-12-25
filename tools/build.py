"""Packs js/*.js into plain scripts, and the demo frames into frames/pack.js.
Then stamps both pages and writes sw.js, so every visitor gets files that match.

Browsers refuse module scripts and picture reading on pages opened from a
folder; plain scripts with the pictures inside work there and on a server.
Run after any change in js/ or frames/:  python tools/build.py
"""
import base64
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
IMPORT = re.compile(r"^import \{([^}]*)\} from '\./(\w+)\.js';\n", re.M)
EXPORT = re.compile(r"^export ((?:async )?function|const|class) (\w+)", re.M)


# Stops a cached old page from running with a newer script: it fetches the page
# again, once, and starts over.
HEAD = """const BUILD = window.BUILD = '%BUILD%';
if (document.documentElement.dataset.build !== BUILD && location.protocol.startsWith('http') && sessionStorage.getItem(`fresh:${location.pathname}`) !== BUILD) {
  sessionStorage.setItem(`fresh:${location.pathname}`, BUILD);
  fetch(location.href, { cache: 'reload' }).finally(() => location.reload());
  return;
}
"""


def pack(entry):
    done, out = set(), []

    def add(name):
        if name in done:
            return
        done.add(name)
        src = (ROOT / "js" / f"{name}.js").read_text("utf8")
        for m in IMPORT.finditer(src):
            add(m.group(2))
        names = [m.group(2) for m in EXPORT.finditer(src)]
        src = IMPORT.sub(lambda m: f"const {{{m.group(1)}}} = $m.{m.group(2)};\n", src)
        src = EXPORT.sub(r"\1 \2", src)
        assert not re.search(r"^(import|export)\b", src, re.M), name
        out.append(f"// ---- js/{name}.js ----\n$m.{name} = (() => {{\n{src}\nreturn {{ {', '.join(names)} }};\n}})();\n")

    add(entry)
    return "// Built by tools/build.py from js/. Edit the files there.\n(() => {\n'use strict';\n" + HEAD + "const $m = {};\n" + "\n".join(out) + "})();\n"


def frames():
    f = ROOT / "frames"
    uri = lambda n: "data:image/webp;base64," + base64.b64encode((f / n).read_bytes()).decode()
    meta = json.loads((f / "frames.json").read_text("utf8"))
    data = {i: dict(meta=m, front=uri(f"{i}.webp"), mask=uri(f"{i}-m.webp"), thumb=uri(f"{i}-t.webp")) for i, m in meta.items()}
    return "window.DEMO_FRAMES = " + json.dumps(data, separators=(",", ":")) + ";\n"


PAGES = ["index.html", "shop.html"]
STAMP = re.compile(r'(\?v=|data-build=")\w*')
texts = {"mirror.js": pack("app"), "shop.js": pack("shop"), "frames/pack.js": frames()}
pages = {n: STAMP.sub(r"\1", (ROOT / n).read_text("utf8")) for n in PAGES}
styles = [f"css/{n}.css" for n in ("base", "mirror", "shop")]
worker = (ROOT / "tools/sw.js").read_text("utf8")

h = hashlib.sha256()
for t in [*texts.values(), *pages.values(), *((ROOT / n).read_text("utf8") for n in styles), worker]:
    h.update(t.encode("utf8"))
build = h.hexdigest()[:10]

files = ["./", *PAGES, "icon.svg", "manifest.webmanifest", *(f"{n}?v={build}" for n in [*styles, *texts])]
texts["sw.js"] = worker.replace("%FILES%", json.dumps(files))
for name, text in {**texts, **{n: STAMP.sub(rf"\g<1>{build}", t) for n, t in pages.items()}}.items():
    text = text.replace("%BUILD%", build)
    (ROOT / name).write_text(text, "utf8")
    print(name, len(text) // 1024, "KB")
print("build", build)
