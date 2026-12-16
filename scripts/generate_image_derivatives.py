#!/usr/bin/env python3
"""
Build the published portfolio images from private originals.

Originals live OUTSIDE the site, in sources_images/<subdirs>/<file> (git-ignored,
never served). This script writes, for every file referenced in
portfolio_images.json (fields "filename" and "gallery"):

  public/assets/images/thumbs/<subdirs>/<basename>-thumb.webp   (max 400 px)
  public/assets/images/webp/<subdirs>/<basename>.webp           (max 1600 px, watermark)

Protection (decided 2026-12-16): limited size, visible "(c) Callisto Arts"
watermark, copyright written in EXIF. Vector files (AI, EPS, SVG, PDF) are
never published: export a flattened raster into sources_images first.

Usage:
  python scripts/generate_image_derivatives.py              # all images
  python scripts/generate_image_derivatives.py --only Restauration/contest
  python scripts/generate_image_derivatives.py --dry-run
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

try:
    from PIL import Image, ImageDraw, ImageFont, ImageOps

    _LANCZOS = Image.Resampling.LANCZOS
except ImportError:
    print("Install Pillow: pip install -r scripts/requirements-images.txt", file=sys.stderr)
    sys.exit(1)

ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIR = ROOT / "sources_images"
IMAGES_DIR = ROOT / "public" / "assets" / "images"
JSON_PATH = IMAGES_DIR / "portfolio_images.json"
THUMB_ROOT = IMAGES_DIR / "thumbs"
WEBP_ROOT = IMAGES_DIR / "webp"

THUMB_MAX_SIDE = 400
FULL_MAX_SIDE = 1600
THUMB_QUALITY = 82
FULL_QUALITY = 80

WATERMARK_TEXT = "© Callisto Arts"
COPYRIGHT = "© Callisto Arts (Frederique Charton). Reproduction interdite."
ARTIST = "Callisto Arts"
# Strong diagonal watermark for high-value redrawn work (path prefixes).
STRONG_PREFIXES = ("Restauration/contest/",)

# OFL font (Nunito). Falls back to Pillow's default font if not found.
FONT_CANDIDATES = [
    ROOT / "scripts" / "fonts" / "Nunito-ExtraBold.ttf",
    Path.home() / "AppData/Local/Microsoft/Windows/Fonts/NunitoExtraBold.ttf",
    Path("/usr/share/fonts/truetype/nunito/Nunito-ExtraBold.ttf"),
]

ALLOWED_EXT = {".jpg", ".jpeg", ".png", ".webp"}


def load_font(size: int) -> ImageFont.ImageFont:
    for p in FONT_CANDIDATES:
        if p.is_file():
            return ImageFont.truetype(str(p), size)
    return ImageFont.load_default(size)


def exif_bytes() -> bytes:
    ex = Image.Exif()
    ex[0x013B] = ARTIST  # Artist
    ex[0x8298] = COPYRIGHT  # Copyright
    return ex.tobytes()


def to_rgb(im: Image.Image) -> Image.Image:
    if im.mode in ("RGBA", "LA", "P", "PA"):
        im = im.convert("RGBA")
        bg = Image.new("RGB", im.size, (255, 255, 255))
        bg.paste(im, mask=im.split()[-1])
        return bg
    return im.convert("RGB")


def watermark(im: Image.Image, strong: bool) -> Image.Image:
    im = to_rgb(im).convert("RGBA")
    w, h = im.size
    layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)

    # Corner mark: text about 3.5 % of the short side, white ~38 % with dark outline.
    size = max(14, int(min(w, h) * 0.035))
    font = load_font(size)
    stroke = max(1, size // 12)
    box = draw.textbbox((0, 0), WATERMARK_TEXT, font=font, stroke_width=stroke)
    tw, th = box[2] - box[0], box[3] - box[1]
    margin = max(8, size // 2)
    draw.text(
        (w - tw - margin - box[0], h - th - margin - box[1]),
        WATERMARK_TEXT,
        font=font,
        fill=(255, 255, 255, 97),
        stroke_width=stroke,
        stroke_fill=(0, 0, 0, 80),
    )
    out = Image.alpha_composite(im, layer)

    if strong:
        # Repeated diagonal mark, ~12 % opacity, cannot be cropped away.
        big = load_font(max(20, int(min(w, h) * 0.07)))
        tile = Image.new("RGBA", (w * 2, h * 2), (0, 0, 0, 0))
        td = ImageDraw.Draw(tile)
        b = td.textbbox((0, 0), WATERMARK_TEXT, font=big)
        step_x, step_y = (b[2] - b[0]) + w // 6, (b[3] - b[1]) * 4
        for row, y in enumerate(range(0, h * 2, step_y)):
            offset = (step_x // 2) if row % 2 else 0
            for x in range(-offset, w * 2, step_x):
                td.text((x, y), WATERMARK_TEXT, font=big, fill=(255, 255, 255, 31),
                        stroke_width=1, stroke_fill=(0, 0, 0, 31))
        tile = tile.rotate(30, resample=Image.Resampling.BICUBIC)
        left, top = (tile.width - w) // 2, (tile.height - h) // 2
        out = Image.alpha_composite(out, tile.crop((left, top, left + w, top + h)))
    return out


def save_webp(im: Image.Image, dest: Path, quality: int) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    to_rgb(im).save(dest, "WEBP", quality=quality, method=6, exif=exif_bytes())


def dest_paths(rel: str) -> tuple[Path, Path]:
    p = Path(rel)
    return (THUMB_ROOT / p.parent / f"{p.stem}-thumb.webp", WEBP_ROOT / p.parent / f"{p.stem}.webp")


def process_one(rel: str, dry_run: bool) -> str:
    src = SOURCE_DIR / rel
    if not src.is_file():
        return f"missing source: {rel}"
    if src.suffix.lower() not in ALLOWED_EXT:
        return f"skip type {src.suffix}: {rel}"
    thumb_path, full_path = dest_paths(rel)
    if dry_run:
        print(f"  [dry-run] {rel}")
        return "ok"
    im = ImageOps.exif_transpose(Image.open(src))
    thumb = im.copy()
    thumb.thumbnail((THUMB_MAX_SIDE, THUMB_MAX_SIDE), _LANCZOS)
    save_webp(thumb, thumb_path, THUMB_QUALITY)
    full = im.copy()
    full.thumbnail((FULL_MAX_SIDE, FULL_MAX_SIDE), _LANCZOS)
    save_webp(watermark(full, rel.startswith(STRONG_PREFIXES)), full_path, FULL_QUALITY)
    return "ok"


def referenced_files(data: dict) -> list[str]:
    seen: dict[str, None] = {}
    for entry in data.get("images") or []:
        for rel in [entry.get("filename"), *(entry.get("gallery") or [])]:
            if isinstance(rel, str) and rel:
                seen[rel.replace("\\", "/").strip("/")] = None
    return list(seen)


def main() -> int:
    parser = argparse.ArgumentParser(description="Build protected WebP images for the portfolio.")
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--only", default="", help="Only process paths starting with this prefix.")
    args = parser.parse_args()

    data = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    files = [f for f in referenced_files(data) if f.startswith(args.only)]
    ok, messages = 0, []
    for rel in files:
        status = process_one(rel, args.dry_run)
        if status == "ok":
            ok += 1
        else:
            messages.append(status)
    for m in messages:
        print(f"  {m}")
    print(f"Done: {ok} processed, {len(messages)} skipped.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
