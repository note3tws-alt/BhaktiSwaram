#!/usr/bin/env python3
"""
Builds / refreshes the music rights register: src/content/rights.json.

One record per song in songs.json (published or not). The register is NOT bundled into the
website; it is the working file for licensing review. Fields that a person fills in
(permissionStatus, rightsHolder, permissionReference, reviewStatus, notes) are preserved on
every refresh; only the facts derived from songs.json are recomputed.

IMPORTANT: availability on YouTube is never treated as permission. Every song starts as
permissionStatus "not-requested" and reviewStatus "needs-verification" (or "questionable").

  python3 scripts/rights/build-rights.py            # refresh rights.json
  python3 scripts/rights/build-rights.py --csv out.csv   # also export a spreadsheet
"""
import csv, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
C = lambda *p: os.path.join(ROOT, 'src', 'content', *p)
CHECKED = '2026-12-01'

# Uploading channel -> what kind of uploader it is and which company the name points to.
# Based on the channel NAME only: whether the channel is the label's verified official
# channel, and whether that label owns the recording, still has to be confirmed.
LABEL = 'label'; ARTIST = 'artist'; ORG = 'organisation'; TOPIC = 'auto-generated'
CHANNELS = {
    'MC Audios And Videos Malayalam': (LABEL, 'MC Audios'), 'mcvideostamil': (LABEL, 'MC Audios'),
    'mcaudiosindia': (LABEL, 'MC Audios'), 'MC Audios Ayyappa Devotional Songs': (LABEL, 'MC Audios'),
    'MC Audios Devotional Songs': (LABEL, 'MC Audios'), 'MC Audios': (LABEL, 'MC Audios'),
    'T-Series Bhakti Sagar': (LABEL, 'T-Series'), 'T-Series': (LABEL, 'T-Series'),
    'T-Series Bhakti Sagar Malayalam': (LABEL, 'T-Series'),
    'Rajshri Soul': (LABEL, 'Rajshri'), 'Sargam Musics': (LABEL, 'Sargam Musics'),
    'Hindu Devotional Manorama Music': (LABEL, 'Manorama Music'), 'Manorama Music Songs': (LABEL, 'Manorama Music'),
    'Amulya Audios and Videos': (LABEL, 'Amulya Audios'),
    'CL Records Bhakthi Malar': (LABEL, 'CL Records'), 'CL Records Music Company': (LABEL, 'CL Records'),
    'CL Records Indian Devotional Songs': (LABEL, 'CL Records'),
    'Aditya Bhakthi': (LABEL, 'Aditya Music'), 'Giri Bhakti': (LABEL, 'Giri'),
    'Shemaroo Bhakti': (LABEL, 'Shemaroo'), 'Strumm Spiritual': (LABEL, 'Strumm'),
    'Times Music Spiritual': (LABEL, 'Times Music'),
    "INRECO's OM - Tamil Bakthi Padalgal - Devotional": (LABEL, 'INRECO'), 'INRECO Carnatic Songs': (LABEL, 'INRECO'),
    'Inreco Malayala Gaanangal': (LABEL, 'INRECO'),
    'Jayasindoor Bhakti Malar': (LABEL, 'Jayasindoor'),
    'Saregama South Devotional': (LABEL, 'Saregama'), 'Saregama Carnatic Classical': (LABEL, 'Saregama'),
    'Saregama Malayalam': (LABEL, 'Saregama'), 'Saregama Tamil': (LABEL, 'Saregama'),
    'Bhakti Lahari Kannada': (LABEL, 'Lahari Music'), 'Bhakti Lahari Tamil': (LABEL, 'Lahari Music'),
    'Audiotracs Hindu Devotional Malayalam': (LABEL, 'Audiotracs'), 'Audiotracs': (LABEL, 'Audiotracs'),
    'Symphony': (LABEL, None), 'Vijay Musical': (LABEL, 'Vijay Musicals'), 'Emusic Abirami': (LABEL, None),
    'Muzik247': (LABEL, 'Muzik247'), 'Ultra Devotional': (LABEL, 'Ultra'), 'Tips Bhakti Prem': (LABEL, 'Tips'),
    'Ayngaran Music': (LABEL, 'Ayngaran'), 'Saina Music': (LABEL, 'Saina Music'),
    'Sony Music Malayalam': (LABEL, 'Sony Music'), 'Sony Music South': (LABEL, 'Sony Music'),
    'Subam Audio Vision': (LABEL, 'Subam Audio Vision'), 'Ashwini Recording Co': (LABEL, 'Ashwini Recording Co'),
    'Sounds of Isha': (ORG, 'Isha Foundation'), 'Nandagovindam Bhajans': (ARTIST, None),
    'K S Chithra': (ARTIST, None), 'Chithra Arun - OFFICIAL': (ARTIST, None),
    'Raghuram Manikandan': (ARTIST, None), 'Hiranmayee Rajagopal': (ARTIST, None),
}
FILM_RISK_CHANNELS = {'T-Series', 'Sony Music South', 'Sony Music Malayalam'}
JUNK = re.compile(r'https?:|@|#|\b(remix|dj|karaoke|cover|reels?|status|shorts?|trailer|teaser|promo)\b', re.I)


def channel_info(name):
    if not name:
        return 'unknown', None
    if name.endswith(' - Topic'):
        return TOPIC, None
    return CHANNELS.get(name, ('unknown', None))


def main():
    songs = json.load(open(C('songs.json')))['songs']
    artists = {a['id']: a for a in json.load(open(C('artists.json')))['artists']}
    albums = {a['id']: a for a in json.load(open(C('albums.json')))['albums']}
    old = {}
    if os.path.exists(C('rights.json')):
        old = {r['id']: r for r in json.load(open(C('rights.json')))['songs']}

    out = []
    for s in songs:
        kind, label = channel_info(s.get('sourceChannel'))
        singers = [artists[a]['name'] for a in s['artistIds'] if a in artists and not artists[a].get('label')]
        flags = []
        if kind == TOPIC:
            flags.append('YouTube auto-generated "Topic" channel: the distributor and rights holder are not named')
        if kind in (ARTIST, ORG):
            flags.append('Uploaded by an artist or organisation channel: confirm it owns the recording (not only the performance)')
        if kind == 'unknown':
            flags.append('Uploader not identified as a label, artist or temple channel')
        if kind == LABEL and not label:
            flags.append('Channel name does not clearly identify the label')
        if s.get('sourceChannel') in FILM_RISK_CHANNELS:
            flags.append('Film/pop label channel: check the song is devotional and not a film soundtrack')
        if JUNK.search(s['title']):
            flags.append('Title looks like a remix, cover, link or social clip')
        if s.get('published') is False:
            flags.append('Held from the site: ' + (s.get('review') or 'unpublished'))
        if not s.get('youtubeId') and not s.get('audioUrl'):
            flags.append('No playable source')

        prev = old.get(s['id'], {})
        auto = 'questionable' if flags else 'needs-verification'
        # keep a person's decision; otherwise follow the automatic flags
        review = prev['reviewStatus'] if prev.get('reviewStatus') in ('verified', 'disabled') else auto
        # A manual "disabled" must also be reflected by published:false in songs.json (validated at build).
        rec = {
            'id': s['id'],
            'title': s['title'],
            'singers': singers,
            'album': albums.get(s.get('albumId'), {}).get('title') if s.get('albumId') else None,
            'sourceUrl': f"https://www.youtube.com/watch?v={s['youtubeId']}" if s.get('youtubeId') else s.get('audioUrl'),
            'uploader': s.get('sourceChannel'),
            'uploaderType': kind,
            'labelFromChannelName': label,
            'embedAllowed': {'value': bool(s.get('youtubeId')), 'checkedAt': CHECKED, 'method': 'YouTube oEmbed'} if s.get('youtubeId') else None,
            # --- filled in by a person; never inferred from YouTube availability ---
            'permissionStatus': prev.get('permissionStatus', 'not-requested'),
            'rightsHolder': prev.get('rightsHolder'),
            'permissionReference': prev.get('permissionReference'),
            'reviewStatus': review,
            'notes': prev.get('notes'),
            # --- automatic ---
            'flags': flags,
        }
        out.append(rec)

    doc = {
        '_readme': [
            'Music rights register for BhaktiSwaram. One record per song in songs.json. Not shipped to the website.',
            'permissionStatus: not-requested | requested | granted | refused | not-required (only with a written reason in notes).',
            'reviewStatus: needs-verification | questionable | verified | disabled. "disabled" songs must have published:false in songs.json.',
            'Embedding being allowed on YouTube is NOT a licence for this site; it only means the YouTube embedded player may play the video.',
            'uploader / labelFromChannelName come from the YouTube channel name and are not proof of ownership.',
            'Refresh with: python3 scripts/rights/build-rights.py',
        ],
        'updated': CHECKED,
        'songs': out,
    }
    with open(C('rights.json'), 'w') as f:
        f.write('{\n')
        for k in ('_readme', 'updated'):
            f.write(f'  {json.dumps(k)}: {json.dumps(doc[k], ensure_ascii=False)},\n')
        f.write('  "songs": [\n' + ',\n'.join('    ' + json.dumps(r, ensure_ascii=False, separators=(",", ":")) for r in out) + '\n  ]\n}\n')

    if '--csv' in sys.argv:
        path = sys.argv[sys.argv.index('--csv') + 1]
        cols = ['id', 'title', 'singers', 'album', 'uploader', 'uploaderType', 'labelFromChannelName', 'sourceUrl',
                'embedAllowed', 'permissionStatus', 'rightsHolder', 'permissionReference', 'reviewStatus', 'flags', 'notes']
        with open(path, 'w', newline='', encoding='utf-8-sig') as f:
            w = csv.writer(f); w.writerow(cols)
            for r in out:
                w.writerow([', '.join(r[c]) if isinstance(r[c], list) and c != 'flags' else
                            ' | '.join(r[c]) if c == 'flags' else
                            ('yes (' + r[c]['checkedAt'] + ')' if c == 'embedAllowed' and r[c] else r[c] or '') for c in cols])

    from collections import Counter
    print(len(out), 'records;', dict(Counter(r['reviewStatus'] for r in out)), dict(Counter(r['uploaderType'] for r in out)))


if __name__ == '__main__':
    main()
