"""Draw the app icon: python3 tools/make_icons.py, then resize with sips (see APP-TEMPLATE.md)."""
import pathlib
import struct
import zlib

SIZE = 512
BACK, DOT, DASH = (107, 62, 31), (240, 211, 132), (255, 248, 234)
OUT = pathlib.Path(__file__).resolve().parent.parent / "icons" / "icon-512.png"


def cover(x, y, x1, x2, r):
    """How much of this pixel is inside a rounded bar from x1 to x2 (0 to 1, for smooth edges)."""
    dx = x - min(max(x, x1), x2)
    return min(1, max(0, r - (dx * dx + (y - SIZE / 2) ** 2) ** 0.5 + 0.5))


rows = bytearray()
for y in range(SIZE):
    rows.append(0)
    for x in range(SIZE):
        dot, dash = cover(x, y, 142, 142, 42), cover(x, y, 268, 370, 42)
        rows += bytes(round(b + (d - b) * dot + (h - b) * dash) for b, d, h in zip(BACK, DOT, DASH))


def chunk(kind, data):
    return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))


OUT.write_bytes(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", SIZE, SIZE, 8, 2, 0, 0, 0))
                + chunk(b"IDAT", zlib.compress(bytes(rows), 9)) + chunk(b"IEND", b""))
