"""
Builds the BhaktiSwaram brand SVGs (pure vector paths, no embedded fonts or images).

  pip install fonttools uharfbuzz brotli
  BRAND_FONTS=/path/to/ttf-folder python3 scripts/brand/build-brand.py public/brand
  node scripts/brand/render-png.cjs

BRAND_FONTS must hold static TTFs (all SIL Open Font License):
  noto-sans-devanagari-devanagari-500-normal.ttf  (Om glyph, @fontsource/noto-sans-devanagari)
  cormorant-garamond-latin-600-normal.ttf        (wordmark, @fontsource/cormorant-garamond)
  manrope-600.ttf                                (tagline, Manrope variable at wght 600)
The symbol: the Om rests in a lotus whose petals are drawn as sound waves; the Om's bindu
(the dot, the point sound arises from) is gold, like the waves.
"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from glyphs import shape
OUT = sys.argv[1] if len(sys.argv) > 1 else 'public/brand'
F = os.environ.get('BRAND_FONTS', os.path.join(os.path.dirname(__file__), 'fonts'))
OM_FONT = f'{F}/noto-sans-devanagari-devanagari-500-normal.ttf'
WORD_FONT = f'{F}/cormorant-garamond-latin-600-normal.ttf'
TAG_FONT = f'{F}/manrope-600.ttf'
MAROON, GOLD, GOLD_DEEP, CREAM = '#4B1D24', '#C9A45C', '#A9843F', '#F7F0E5'
SW = 24
LINES = ['M256 440C150 436 86 360 100 206', 'M256 440C362 436 426 360 412 206',
         'M226 404C178 390 150 356 150 296', 'M286 404C334 390 362 356 362 296']
OM_H, OM_Y, SHIFT = 176, 206, -29   # glyph height, centre y, vertical centring of the mark in 512

def om_path():
    d, b, _ = shape(OM_FONT, 'ॐ', 100)
    w, h = b[2]-b[0], b[3]-b[1]; s = OM_H/h
    return d, s, 256-(b[0]+w/2)*s, OM_Y-(b[1]+h/2)*s
OM_D, OM_S, OM_TX, OM_TY = om_path()
import re as _re
_subs=_re.findall(r'M[^M]*', OM_D)
BINDU = min(_subs, key=len)          # the dot of the chandrabindu: the bindu, source of sound (nada)
OM_BODY = ''.join(x for x in _subs if x is not BINDU)

def mark(om_c, line_c, x=0, y=0, size=512):
    k = size/512
    return (f'<g transform="translate({x:.2f} {y:.2f}) scale({k:.5f}) translate(0 {SHIFT})">'
            f'<g fill="none" stroke="{line_c}" stroke-width="{SW}" stroke-linecap="round">'
            + ''.join(f'<path d="{d}"/>' for d in LINES) +
            f'</g><g transform="translate({OM_TX:.2f} {OM_TY:.2f}) scale({OM_S:.5f})"><path fill="{om_c}" d="{OM_BODY}"/><path fill="{line_c}" d="{BINDU}"/></g></g>')
# visual bounds of the mark inside its 512 box (after SHIFT): x 88..424, y 89..423
MB = (88, 118+SHIFT, 424, 452+SHIFT)

def svg(w, h, body, title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" width="{w:.0f}" height="{h:.0f}" role="img" aria-label="{title}">'
            f'<title>{title}</title>{body}</svg>\n')

def wordmark(size, x, base, color):
    d, b, adv = shape(WORD_FONT, 'BhaktiSwaram', size, x, base, tracking=size*0.005)
    return f'<path fill="{color}" d="{d}"/>', b

def write(name, text):
    open(os.path.join(OUT, name), 'w').write(text)

themes = {'light': (MAROON, GOLD_DEEP, MAROON), 'dark': (CREAM, GOLD, CREAM)}
for th, (om_c, line_c, word_c) in themes.items():
    # Icon (symbol only, square, transparent)
    write(f'icon-{th}.svg', svg(512, 512, mark(om_c, line_c), 'BhaktiSwaram'))
    # Horizontal: mark left, wordmark right
    mh = 120; ms = mh/((MB[3]-MB[1])/512)   # mark box size so the visible mark is mh tall
    k = ms/512; mx = -MB[0]*k; my = -MB[1]*k
    markw = (MB[2]-MB[0])*k
    _, b = wordmark(100, 0, 0, word_c)
    wsize = 100 * (mh*0.62)/(b[3]-b[1])          # wordmark height = 62% of mark
    wtmp, b = wordmark(wsize, 0, 0, word_c)
    gap = mh*0.24
    wx = markw + gap - b[0]; wbase = mh/2 - (b[1]+b[3])/2 + mh*0.03
    w, b2 = wordmark(wsize, wx, wbase, word_c)
    W = b2[2] + 2
    write(f'logo-horizontal-{th}.svg', svg(W, mh, mark(om_c, line_c, mx, my, ms) + w, 'BhaktiSwaram'))
    # Primary: mark above, wordmark centred below
    mh2 = 200; ms2 = mh2/((MB[3]-MB[1])/512); k2 = ms2/512
    _, b = wordmark(100, 0, 0, word_c)
    wsize2 = 100*(mh2*0.36)/(b[3]-b[1])
    _, b = wordmark(wsize2, 0, 0, word_c)
    ww = b[2]-b[0]; W2 = max(ww, (MB[2]-MB[0])*k2)
    mx2 = W2/2 - 256*k2; my2 = -MB[1]*k2
    gap2 = mh2*0.18; base2 = mh2 + gap2 - b[1]
    w2, b3 = wordmark(wsize2, W2/2-ww/2-b[0], base2, word_c)
    write(f'logo-primary-{th}.svg', svg(W2, b3[3]+2, mark(om_c, line_c, mx2, my2, ms2) + w2, 'BhaktiSwaram'))
    # Tagline (kept separate so it can be dropped at small sizes)
    d, b, _ = shape(TAG_FONT, 'LET DEVOTION FILL YOUR DAY.', 28, 0, 0, tracking=28*0.18)
    tc = GOLD_DEEP if th == 'light' else GOLD
    write(f'tagline-{th}.svg', svg(b[2]-b[0]+2, b[3]-b[1]+2, f'<path fill="{tc}" transform="translate({1-b[0]:.2f} {1-b[1]:.2f})" d="{d}"/>', 'Let Devotion Fill Your Day.'))
# App icon / favicon: maroon tile
tile = f'<rect width="512" height="512" rx="112" fill="{MAROON}"/>' + mark(CREAM, GOLD)
write('app-icon.svg', svg(512, 512, tile, 'BhaktiSwaram'))
# Maskable icon: full-bleed background, mark inside the 80% safe zone
write('app-icon-maskable.svg', svg(512, 512, f'<rect width="512" height="512" fill="{MAROON}"/>' + mark(CREAM, GOLD, 51.2, 51.2, 409.6), 'BhaktiSwaram'))
# Favicon: same tile, mark enlarged for 16-32px legibility
write('favicon.svg', svg(512, 512, f'<rect width="512" height="512" rx="96" fill="{MAROON}"/>' + mark(CREAM, GOLD, -44, -40, 600), 'BhaktiSwaram'))
# Apple touch icon source: full-bleed square (iOS rounds the corners itself)
write('apple-touch-icon.svg', svg(512, 512, f'<rect width="512" height="512" fill="{MAROON}"/>' + mark(CREAM, GOLD, -20, -16, 552), 'BhaktiSwaram'))
print('ok')
