"""
build-public.py - allowlisted public build for the Infinity site.

Copies ONLY the public surface into ../public/ and verifies that no
private, dev-only or internal files leaked in. Run:

    python scripts/build-public.py

Idempotent: wipes public/ and rebuilds every run.
No dependencies (stdlib only). Exits 1 on any leak detection.

The allowlist mirrors what a host (Vercel/Netlify) would serve:
root HTML, llms.txt/robots.txt/sitemap.xml, machines/, css/, js/,
assets/ minus the dev reference dump (assets/img/original/).

Excluded and asserted absent from the output:
  docs/          - internal knowledge base, collaboration, audit files
  scripts/       - generators, redirect tables, this script
  reviews/       - review artifacts
  .impeccable/   - design hook state
  root shot_*/verify_*.png - dev screenshots
  README.md      - dev readme
  machine.html   - legacy JS template, fully superseded by 301s in
                   scripts/legacy-redirects.json (host intercepts)
"""
import shutil
import sys
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
OUT = SITE / "public"

ALLOW_FILES = {
    "index.html", "products.html", "applications.html", "brands.html",
    "about.html", "contact.html", "compare.html", "404.html",
    "llms.txt", "robots.txt", "sitemap.xml",
}
ALLOW_DIRS = ["css", "js", "machines"]
# copy whole tree, then drop the dev reference dump
ASSET_EXCLUDE_DIRS = {"original"}
# Legacy product photos kept in the source tree but never shipped in the
# public build. Asset-relative posix paths; originals stay in place.
EXCLUDED_ASSET_FILES = frozenset({
    "img/products/E-Jet-V0.png",
    "img/products/Q-Jet-Plus-1024.png",
    "img/products/Q-Jet-banner.png",
    "img/products/VK-JET-3500.png",
})


def copy_tree(src: Path, dst: Path, exclude_files: frozenset = frozenset()) -> int:
    n = 0
    for p in src.rglob("*"):
        if p.is_file():
            rel = p.relative_to(src)
            if any(part in ASSET_EXCLUDE_DIRS for part in rel.parts):
                continue
            if rel.as_posix() in exclude_files:
                continue
            target = dst / rel
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(p, target)
            n += 1
    return n


def main() -> int:
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()

    copied = 0
    for name in sorted(ALLOW_FILES):
        src = SITE / name
        if not src.exists():
            print(f"ABORT: allowlisted file missing in site tree: {name}")
            return 1
        shutil.copy2(src, OUT / name)
        copied += 1
    for d in ALLOW_DIRS:
        src = SITE / d
        if not src.is_dir():
            print(f"ABORT: allowlisted dir missing: {d}")
            return 1
        copied += copy_tree(src, OUT / d)
    copied += copy_tree(SITE / "assets", OUT / "assets", EXCLUDED_ASSET_FILES)

    # negative checks: nothing private/dev may appear in public/
    forbidden = [
        "docs", "scripts", "reviews", "README.md", "machine.html",
        "shot_hero.png", "shot_index.png", "shot_index2.png",
        "verify_cards.png", "verify_hero.png",
    ]
    leaked = []
    for f in OUT.rglob("*"):
        rel = f.relative_to(OUT)
        if f.name in ASSET_EXCLUDE_DIRS:
            leaked.append(str(rel))
        elif f.is_file() and f.name in forbidden:
            leaked.append(str(rel))
        if ".impeccable" in rel.parts or "INFINITY_KNOWLEDGE_BASE" in f.name:
            leaked.append(str(rel))
        # regression guard: excluded legacy assets must never reach the build
        if f.is_file() and rel.parts and rel.parts[0] == "assets":
            if rel.relative_to("assets").as_posix() in EXCLUDED_ASSET_FILES:
                leaked.append(str(rel))
    if leaked:
        print("ABORT: private files leaked into public/ :")
        for x in leaked:
            print("  " + x)
        return 1

    # positive checks: the machine catalogue and key pages survived
    machine_pages = sorted((OUT / "machines").glob("*.html"))
    if len(machine_pages) != 42:
        print(f"ABORT: expected 42 machine pages in public/, found {len(machine_pages)}")
        return 1
    for required in ALLOW_FILES | {"sitemap.xml"} | {"robots.txt"}:
        if not (OUT / required).exists():
            print(f"ABORT: required public file missing: {required}")
            return 1

    print(f"public/ built: {copied} files (42 machine pages + {len(ALLOW_FILES)} root files + css/js/assets)")
    print("leak check: PASS (no docs/, scripts/, reviews/, dev PNGs, .impeccable/, knowledge base)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
