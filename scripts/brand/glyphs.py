import sys, json, uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

def shape(fontpath, text, size, x=0, y=0, tracking=0, features=None):
    """Return (svg path d, bbox(x0,y0,x1,y1) in svg coords, advance) for text with baseline at y."""
    tt = TTFont(fontpath); gs = tt.getGlyphSet(); upm = tt['head'].unitsPerEm
    blob = hb.Blob.from_file_path(fontpath); face = hb.Face(blob); font = hb.Font(face)
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties()
    hb.shape(font, buf, features or {"kern": True, "liga": True})
    s = size/upm; pen = SVGPathPen(gs); bp = BoundsPen(gs)
    cx = 0
    order = tt.getGlyphOrder()
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        name = order[info.codepoint]
        t = (s, 0, 0, -s, x + (cx + pos.x_offset)*s, y - pos.y_offset*s)
        gs[name].draw(TransformPen(pen, t)); gs[name].draw(TransformPen(bp, t))
        cx += pos.x_advance + tracking*upm/size if False else pos.x_advance
        cx += tracking/s
    import re
    d=re.sub(r'-?\d+\.\d+', lambda m: ('%.1f'%float(m.group())).rstrip('0').rstrip('.'), pen.getCommands())
    return d, bp.bounds, cx*s
