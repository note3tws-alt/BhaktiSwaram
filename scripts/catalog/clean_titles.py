"""Shared title-cleaning rules for imported YouTube songs.

Only removes packaging noise (\"Video Song\", hashtags, \"By <singer>\", etc.).
It never invents words: if cleaning would leave nothing meaningful, the
original title is kept.
"""
import re

NOISE = [
    r'#\S+',
    r'\((?:official|full|lyrical|lyric|audio|video|hd|4k)[^)]*\)',
    r'\[(?:official|full|lyrical|lyric|audio|video|hd|4k)[^\]]*\]',
    r'\b(?:official\s+)?(?:full\s+)?(?:lyrical\s+)?(?:video|audio)\s+song\b',
    r'\bfull\s+song\b', r'\blyrical\s+song\b', r'\bwith\s+lyrics\b', r'\blyrical\b',
    r'\bofficial\s+(?:video|audio)\b', r'\b(?:hd|4k)\b',
    r'\(\s*jukebox\s*\)', r'\bjukebox\b', r'\bvideo\s*$', r'\bvideo\s+(?=tamil|malayalam)',
]

BY_NAME = re.compile(r'\s+\(?(?i:(?:sung\s+)?by|feat\.?|ft\.?)\s+([A-Z][\w.]*(?:\s+[A-Z][\w.]*){0,3})\)?\s*$')

def split_title(title: str, singers: list[str]) -> tuple[str, str | None]:
    """Returns (clean title, singer named in the title as 'by X', if any)."""
    t = clean_title(title, singers)
    m = BY_NAME.search(t)
    if m and len(t[:m.start()].strip()) >= 3:
        return t[:m.start()].strip(' ,-–|'), m.group(1).strip()
    return t, None

def clean_title(title: str, singers: list[str]) -> str:
    t = re.sub(r'\b(?:video|audio)\s+songs\b', 'Songs', title, flags=re.I).replace('●', '|').replace('•', '|')
    # drop trailing ellipsis fragments left by YouTube truncation
    t = t.replace('#', ' | #')
    if t.endswith('…'):
        t = t[:-1]
        t = re.sub(r'\s*[,|–-]\s*[^,|–-]*$', '', t) if re.search(r'[,|–-]', t) else re.sub(r'\s+\S*$', '', t)
    t = re.sub(r'\|\s*#', '| ', t).strip(' |')
    t = re.sub(r'\(radio edit\)', ' ', t, flags=re.I)
    for pat in NOISE:
        t = re.sub(pat, ' ', t, flags=re.I)
    for name in sorted(singers, key=len, reverse=True):
        if len(name) < 5: continue
        esc = re.escape(name).replace(r'\ ', r'\s*').replace(r'\.', r'\.?')
        t = re.sub(r'\b(?:sung\s+)?by\s+' + esc, ' ', t, flags=re.I)
        t = re.sub(r'[,|–-]\s*' + esc + r'\s*(?=$|[,|–-])', ' ', t, flags=re.I)
        if ' ' in name.strip() and re.search(r'[\u0d00-\u0d7f]', t):
            t = re.sub(r'(?<=\s)' + esc + r'(?=\s|$)', ' ', t, flags=re.I)
    # if separated by pipes, keep the first meaningful segment
    if '|' in t:
        parts = [p.strip() for p in t.split('|') if p.strip()]
        if parts: t = parts[0]
    t = re.sub(r'\s*[,:\-–|]+\s*$', '', t)
    t = re.sub(r'^\s*[,:\-–|]+\s*', '', t)
    t = re.sub(r'\(\s*\)', '', t)
    if t.count('(') > t.count(')'):
        t = t[:t.rfind('(')]
    t = re.sub(r'\s+,', ',', t)
    t = re.sub(r',(?=\S)', ', ', t)
    t = re.sub(r'^[^\w"\'(]+|[^\w)"\'.!?]+$', '', t)
    t = re.sub(r'\s{2,}', ' ', t).strip(' "\'')
    if len(re.sub(r'[^\w]', '', t)) < 3:
        return title
    return t
