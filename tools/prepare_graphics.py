#!/usr/bin/env python3
from PIL import Image
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
GRAPHICS = ROOT / "graphics"
def indexed_bmp(source, target, transparent):
    image = Image.open(source).convert("RGBA")
    if transparent:
        keyed = Image.new("RGB", image.size, (255, 0, 255))
        keyed.paste(image.convert("RGB"), mask=image.getchannel("A"))
        quantized = keyed.quantize(colors=15, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
        source_palette = quantized.getpalette()
        colors = [tuple(source_palette[i:i + 3]) for i in range(0, 45, 3)]
        palette = [(255, 0, 255)] + colors
        output = Image.new("P", image.size)
        flat = []
        for color in keyed.getdata():
            if color == (255, 0, 255):
                flat.append(0)
            else:
                flat.append(min(range(1, 16), key=lambda i: sum((palette[i][c] - color[c]) ** 2 for c in range(3))))
        output.putdata(flat)
        output.putpalette([v for color in palette for v in color] + [0] * (768 - 48))
    else:
        output = image.convert("RGB").quantize(colors=16, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
        palette = output.getpalette()[:48]
        output.putpalette(palette + [0] * (768 - len(palette)))
    output.save(target, format="BMP")
indexed_bmp(GRAPHICS / "town.png", GRAPHICS / "town.bmp", False)
indexed_bmp(GRAPHICS / "trainer.png", GRAPHICS / "trainer.bmp", True)
print("Prepared GBA 4bpp graphics")
