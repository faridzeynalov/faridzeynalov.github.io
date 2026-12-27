"""Builds the display serif in src/fonts/playfair from the variable Playfair (SIL OFL 1.1).

Playfair draws a separate, much finer design for very large sizes. This keeps only that cut (optical
size 260) with weights 300-700, and only the letters the site's three languages use, which brings
each file down to about 50 KB. The share image can't read variable or woff2 fonts, so it gets a
light one of its own.

Usage: pip install fonttools brotli
       python3 scripts/build-display-font.py <folder with Playfair.ttf and Playfair-Italic.ttf>
Sources: https://github.com/google/fonts/tree/main/ofl/playfair
"""

import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

OUT = "src/fonts/playfair"
EXTRA = "əƏğĞşŞıİŋœŒšŠžŽčČ–—‘’“”„•…‹›€№→←↗−×"
ALPHABETS = {
    "latin": [*range(0x20, 0x7F), *range(0xA0, 0x100), *map(ord, EXTRA)],
    "cyrillic": [*range(0x400, 0x460), 0x490, 0x491],
}
FEATURES = ["kern", "liga", "calt", "ccmp", "locl", "mark", "mkmk", "lnum", "case", "ss01"]


def cut(source, letters):
    font = instantiateVariableFont(TTFont(source), {"opsz": 260, "wdth": 100, "wght": (300, 700)})
    options = subset.Options()
    options.layout_features = FEATURES
    options.name_IDs = ["*"]
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=letters)
    subsetter.subset(font)
    return font


def save(font, name, flavor):
    font.flavor = flavor
    font.save(f"{OUT}/{name}.{flavor}")


for file, style in (("Playfair", "roman"), ("Playfair-Italic", "italic")):
    for alphabet, letters in ALPHABETS.items():
        font = cut(f"{sys.argv[1]}/{file}.ttf", letters)
        save(font, f"playfair-display-{style}-{alphabet}", "woff2")
        if (style, alphabet) == ("roman", "latin"):
            save(instantiateVariableFont(font, {"wght": 300}), "og-light", "woff")
