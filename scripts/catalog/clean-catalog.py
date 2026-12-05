#!/usr/bin/env python3
"""
Repeatable clean-up pass over src/content/songs.json and artists.json.

    python3 scripts/catalog/clean-catalog.py          # apply
    python3 scripts/catalog/clean-catalog.py --dry    # report only

What it does (and never does):
  * Removes accidental duplicates: the same song (same cleaned title, same
    deity, length within 12 s) uploaded by several channels. The best copy is
    kept (named singer > Malayalam title > featured > most plays). Removed IDs
    are recorded in song-aliases.json so old links and saved favourites keep
    working and Netlify can 301-redirect the old song pages.
  * Strips packaging noise from titles ("with Lyrics", "Video Song", hashtags,
    "By <singer>"). A singer named in the title moves to the singer field.
  * Applies the reviewed deity corrections and removals in fixes.json.
  * Merges duplicate artists (e.g. "K S Chithra" / "K. S. Chithra").
  * Never invents titles, singers, albums or durations.
"""
import json, re, sys, collections
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from clean_titles import split_title  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
CONTENT = ROOT / 'src' / 'content'
DRY = '--dry' in sys.argv

songs = json.loads((CONTENT / 'songs.json').read_text())['songs']
artists = json.loads((CONTENT / 'artists.json').read_text())['artists']
playlists_doc = json.loads((CONTENT / 'playlists.json').read_text())
aliases_path = CONTENT / 'song-aliases.json'
aliases = json.loads(aliases_path.read_text())['aliases'] if aliases_path.exists() else {}
fixes = json.loads((Path(__file__).parent / 'fixes.json').read_text())

report = collections.Counter()
key = lambda n: re.sub(r'[^a-z0-9]', '', n.lower())
# Title key for duplicate detection: letters and digits in any script; spaces, punctuation and
# vowel-length marks are ignored so "ശ്രീദേവി" and "ശ്രീ ദേവീ" meet.
title_key = lambda t: ''.join(ch for ch in t.lower() if ch.isalnum())
slug = lambda n: re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', n.lower())).strip('-')

# ---- 1. merge duplicate artists ------------------------------------------
by_key, artist_remap = {}, {}
for a in artists:
    k = key(a['name'])
    if k in by_key:
        artist_remap[a['id']] = by_key[k]['id']
        report['artists merged'] += 1
    else:
        by_key[k] = a
artists = [a for a in artists if a['id'] not in artist_remap]
for a in artists:
    if a['id'] in fixes.get('artistRename', {}):
        a['name'] = fixes['artistRename'][a['id']]
    if a['id'] in fixes.get('artistNative', {}):
        a['nativeName'] = fixes['artistNative'][a['id']]
for s in songs:
    s['artistIds'] = list(dict.fromkeys(artist_remap.get(x, x) for x in s['artistIds']))

artist_by_id = {a['id']: a for a in artists}
names = [a['name'] for a in artists]
is_label = lambda s: all(artist_by_id.get(x, {}).get('label') for x in s['artistIds'])

# ---- 2. reviewed removals and deity fixes ----------------------------------
remove_ids = set(fixes['remove'])
person_titles = {key(n) for n in names} | {key(n) for n in fixes.get('personTitles', [])}
kept = []
for s in songs:
    if s['id'] in remove_ids:
        report['removed: reviewed (film song / not a song)'] += 1; continue
    if re.match(r'^\s*sung\s+by\b', s['title'], re.I) or key(s['title']) in person_titles:
        report['removed: title is a singer name, real title unknown'] += 1; continue
    if s['id'] in fixes['deity']:
        s['deity'] = fixes['deity'][s['id']]; report['deity corrected'] += 1
    kept.append(s)
songs = kept

# ---- 3. clean titles, move "by <singer>" into the singer field -------------
for s in songs:
    title, by = split_title(s['title'], names)
    if title != s['title']:
        report['titles cleaned'] += 1
        s['title'] = title
    if by:
        k = key(by)
        a = by_key.get(k)
        if not a:
            a = {'id': slug(by), 'name': by}
            artists.append(a); by_key[k] = a; artist_by_id[a['id']] = a
            report['singers added from titles'] += 1
        if a['id'] not in s['artistIds']:
            s['artistIds'] = [x for x in s['artistIds'] if not artist_by_id.get(x, {}).get('label')] + [a['id']] \
                if is_label(s) else s['artistIds'] + [a['id']]

# ---- 4. remove duplicates --------------------------------------------------
def quality(s, i):
    return (
        0 if is_label(s) else 4,
        2 if s.get('titleNative') else 0,
        3 if s.get('featured') else 0,
        s.get('plays', 0),
        -i,
    )

order = {s['id']: i for i, s in enumerate(songs)}
groups = collections.defaultdict(list)
for s in songs:
    groups[(title_key(s['title']), s['deity'])].append(s)
drop = {}
for group in groups.values():
    if len(group) < 2:
        continue
    group.sort(key=lambda s: s['durationSec'])
    clusters = []
    for s in group:
        if clusters and abs(s['durationSec'] - clusters[-1][-1]['durationSec']) <= 12:
            clusters[-1].append(s)
        else:
            clusters.append([s])
    for c in clusters:
        if len(c) < 2:
            continue
        best = max(c, key=lambda s: quality(s, order[s['id']]))
        for s in c:
            if s is not best:
                drop[s['id']] = best['id']
                # keep the richest metadata on the survivor
                if not best.get('titleNative') and s.get('titleNative'):
                    best['titleNative'] = s['titleNative']
                best['tags'] = sorted(set(best.get('tags', [])) | set(s.get('tags', [])))
                if not best['tags']:
                    best.pop('tags')
# reviewed duplicates whose titles are spelled differently (fixes.json "duplicates")
parent = {}
def find(x):
    while parent.get(x, x) != x:
        x = parent[x]
    return x
by_id = {s['id']: s for s in songs if s['id'] not in drop}
for a, b in fixes.get('duplicates', []):
    a, b = drop.get(a, a), drop.get(b, b)
    if a in by_id and b in by_id:
        parent[find(a)] = find(b)
clusters = collections.defaultdict(list)
for x in parent:
    clusters[find(x)].append(x)
for root, members in clusters.items():
    c = [by_id[x] for x in set(members) | {root}]
    best = max(c, key=lambda s: quality(s, order[s['id']]))
    for s in c:
        if s is not best:
            drop[s['id']] = best['id']
            if not best.get('titleNative') and s.get('titleNative'):
                best['titleNative'] = s['titleNative']
            best['tags'] = sorted(set(best.get('tags', [])) | set(s.get('tags', [])))
            if not best['tags']:
                best.pop('tags')
            best['plays'] = best.get('plays', 0) + s.get('plays', 0)
            report['duplicates removed: reviewed spelling variants'] += 1
report['duplicates removed'] = len(drop)
songs = [s for s in songs if s['id'] not in drop]
aliases.update(drop)
# resolve chains (a -> b -> c)
alive = {s['id'] for s in songs}
for k in list(aliases):
    seen, v = set(), aliases[k]
    while v in aliases and v not in seen:
        seen.add(v); v = aliases[v]
    if v in alive:
        aliases[k] = v
    else:
        del aliases[k]

# ---- 5. keep playlists pointing at live songs ------------------------------
for p in playlists_doc['playlists']:
    if p.get('songIds'):
        p['songIds'] = list(dict.fromkeys(aliases.get(x, x) for x in p['songIds'] if aliases.get(x, x) in alive))

# drop artists nobody references
used = {a for s in songs for a in s['artistIds']}
before = len(artists)
artists = [a for a in artists if a['id'] in used]
report['unused artists removed'] = before - len(artists)

for k, v in report.items():
    print(f'{k:55} {v}')
print(f'{"songs now":55} {len(songs)}')
if DRY:
    sys.exit(0)

def dump_lines(name, items):
    body = ',\n'.join('    ' + json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in items)
    return '{\n  "' + name + '": [\n' + body + '\n  ]\n}\n'

(CONTENT / 'songs.json').write_text(dump_lines('songs', songs))
(CONTENT / 'artists.json').write_text(dump_lines('artists', artists))
(CONTENT / 'playlists.json').write_text(json.dumps(playlists_doc, ensure_ascii=False, indent=2) + '\n')
aliases_path.write_text(json.dumps({'_comment': 'Old song id -> current song id. Old links, favourites and playlists are redirected.', 'aliases': dict(sorted(aliases.items()))}, ensure_ascii=False, indent=2) + '\n')
print('written')
