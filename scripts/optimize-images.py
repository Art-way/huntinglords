from PIL import Image
from pathlib import Path

root = Path(__file__).resolve().parents[1] / "public" / "images" / "articles"
for source in root.glob("*.png"):
    image = Image.open(source).convert("RGB")
    image.thumbnail((1800, 1200), Image.Resampling.LANCZOS)
    output = source.with_suffix(".webp")
    image.save(output, "WEBP", quality=82, method=6)
    print(output.name, output.stat().st_size, image.size)
