"""Make src/fonts/plain-zero.woff2: Atkinson Hyperlegible Next's zero, no slash.

The site's typeface draws every zero with a slash, which makes prices and dates
read like code. This keeps the typeface's own zero, its width and its weights,
and replaces the two halves inside it with one open counter. The font is under
the SIL Open Font License, which allows this, and reserves no name.

Needs: pip install fonttools brotli. Run from the repository root.
"""

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates
from fontTools.ttLib.tables.TupleVariation import TupleVariation

SOURCE = (
    "node_modules/@fontsource-variable/atkinson-hyperlegible-next/files/"
    "atkinson-hyperlegible-next-latin-wght-normal.woff2"
)
OUT = "src/fonts/plain-zero.woff2"

font = TTFont(SOURCE)
options = subset.Options(layout_features=[], name_IDs=["*"], notdef_outline=True)
cutter = subset.Subsetter(options)
cutter.populate(unicodes=[0x30])
cutter.subset(font)

glyph = font["glyf"]["zero"]
base, ends, flags = glyph.getCoordinates(font["glyf"])
base = list(base)
outer = ends[0] + 1
variations = font["gvar"].variations["zero"]


def points(peak):
    """The glyph's points at one of the font's own drawn weights."""
    out = [list(p) for p in base]
    if peak == 0:
        return out
    for v in variations:
        if v.axes["wght"][1] == peak:
            tv = v
            break
    if None in tv.coordinates:
        tv.calcInferredDeltas(GlyphCoordinates(base + [(0, 0)] * 4), list(ends))
    for p, d in zip(out, tv.coordinates):
        p[0] += d[0]
        p[1] += d[1]
    return out


def box(ps):
    xs, ys = [p[0] for p in ps], [p[1] for p in ps]
    return min(xs), min(ys), max(xs), max(ys)


def plain(ps):
    """The outer edge, then the same curve shrunk to the counter's own box."""
    rim = ps[:outer]
    a, b, c, d = box(rim)
    e, f, g, h = box(ps[outer:])
    hole = [
        (e + (x - a) / (c - a) * (g - e), f + (y - b) / (d - b) * (h - f))
        for x, y in rim
    ]
    return [(round(x), round(y)) for x, y in rim + hole[::-1]]


start = plain(points(0))
moved = []
for v in variations:
    now = plain(points(v.axes["wght"][1]))
    deltas = [(p[0] - q[0], p[1] - q[1]) for p, q in zip(now, start)]
    moved.append(TupleVariation(v.axes, deltas + list(v.coordinates[-4:])))

glyph.coordinates = GlyphCoordinates(start)
half = list(flags[:outer])
glyph.flags = bytearray(half + half[::-1])
glyph.endPtsOfContours = [outer - 1, 2 * outer - 1]
glyph.numberOfContours = 2
glyph.program.fromBytecode(b"")
font["gvar"].variations["zero"] = moved
glyph.recalcBounds(font["glyf"])
for record in font["name"].names:
    if record.nameID in (1, 3, 4, 6, 16):
        record.string = "PlainZero"
font.flavor = "woff2"
font.save(OUT)
