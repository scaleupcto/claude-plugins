"""Renders the package's raster icons and logo PNGs from the SVGs in project/assets/Logos.

Writes source/rasters/, which is committed. Run it after changing a logo SVG:

    python3 -m venv .venv && .venv/bin/pip install cairosvg pillow
    .venv/bin/python scripts/build-icons.py

cairosvg needs Cairo (`brew install cairo`). The SVGs are never redrawn: the full-bleed
icons only drop the tile's rounded corners, because iOS and Android round them themselves.
"""

import io
import json
import re
from pathlib import Path

import cairosvg
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
LOGOS = ROOT / "project/assets/Logos"
OUT = ROOT / "source/rasters"
CONFIG = json.loads((ROOT / "design-system.config.json").read_text())
TOKENS = json.loads((ROOT / "project/tokens.json").read_text())


def role(name: str, theme: str) -> str:
    token = next(t for t in TOKENS["color"]["tokens"] if t["name"] == name)
    value = token["value"] if isinstance(token["value"], str) else token["value"][theme]
    alias = re.fullmatch(r"\{(.+)\}", value)
    return role(alias.group(1), theme) if alias else value


def svg(name: str) -> str:
    return (LOGOS / f"{name}.svg").read_text()


def full_bleed(markup: str) -> str:
    """The tile without its rounded corners."""
    return re.sub(r'(<rect [^>]*?) rx="[^"]*"', r"\1", markup, count=1)


def png(markup: str, width: int | None = None, height: int | None = None) -> Image.Image:
    data = cairosvg.svg2png(bytestring=markup.encode(), output_width=width, output_height=height)
    return Image.open(io.BytesIO(data)).convert("RGBA")


def save(image: Image.Image, path: str) -> None:
    target = OUT / path
    target.parent.mkdir(parents=True, exist_ok=True)
    image.save(target, optimize=True)


def main() -> None:
    icons = OUT / "icons"
    icons.mkdir(parents=True, exist_ok=True)

    favicons = {16: png(svg("favicon-16"), 16, 16), 32: png(svg("favicon-32"), 32, 32), 48: png(svg("favicon-32"), 48, 48)}
    for size, image in favicons.items():
        save(image, f"icons/favicon-{size}.png")
    favicons[48].save(icons / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)], append_images=[favicons[16], favicons[32]])

    apple = full_bleed(svg("app-icon-180"))
    (icons / "apple-touch-icon.svg").write_text(apple)
    save(png(apple, 180, 180), "icons/apple-touch-icon.png")

    maskable = full_bleed(svg("app-icon-512"))
    (icons / "maskable-icon.svg").write_text(maskable)
    for size in (192, 512):
        save(png(svg("app-icon-512"), size, size), f"icons/app-icon-{size}.png")
        save(png(maskable, size, size), f"icons/maskable-icon-{size}.png")

    manifest = {
        "name": CONFIG["name"],
        "short_name": CONFIG["name"],
        "icons": [
            {"src": "app-icon-192.png", "sizes": "192x192", "type": "image/png"},
            {"src": "app-icon-512.png", "sizes": "512x512", "type": "image/png"},
            {"src": "maskable-icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable"},
            {"src": "maskable-icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
        ],
        # The browser chrome takes the dark ground; the splash screen the light one.
        "theme_color": role("background", "dark").upper(),
        "background_color": role("background", "light").upper(),
        "display": "standalone",
    }
    (icons / "site.webmanifest").write_text(json.dumps(manifest, indent=2) + "\n")

    # Transparent PNGs for places that can't use SVG, such as email.
    slug = CONFIG["slug"]
    for source in ("lockup", "lockup-reverse"):
        for width in (480, 960, 1920):
            save(png(svg(source), width=width), f"logo/png/{slug}-{source}-{width}.png")
    for source in ("mark", "mark-reverse"):
        for height in (128, 256, 512):
            save(png(svg(source), height=height), f"logo/png/{slug}-{source}-{height}.png")

    print(f"Wrote {sum(1 for p in OUT.rglob('*') if p.is_file())} files to {OUT.relative_to(ROOT)}/")


if __name__ == "__main__":
    main()
