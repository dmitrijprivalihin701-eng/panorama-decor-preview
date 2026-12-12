from pathlib import Path

from PIL import Image, ImageOps

root = Path(__file__).resolve().parents[1]
images = root / "img"
sets = {
    "panels-260518": sorted((images / "panels-260518").glob("*-detail.webp")),
    "room-reform": sorted((images / "room-reform" / "samples").glob("*.webp")),
}
for name, sources in sets.items():
    destination = images / "catalog-thumbnails" / name
    destination.mkdir(parents=True, exist_ok=True)
    for source in sources:
        with Image.open(source) as image:
            preview = ImageOps.exif_transpose(image)
            preview.thumbnail((420, 420), Image.Resampling.LANCZOS)
            preview.save(destination / source.name, "WEBP", quality=78, method=5)
