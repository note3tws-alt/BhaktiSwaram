#!/usr/bin/env python3
"""
Builds the MUSIC SOURCE DATABASE (src/content/rights.json) and applies its decisions to
songs.json. This file is the single source of truth for whether a song may appear on
BhaktiSwaram and whether it may play there.

Statuses (the only three):
  VERIFIED      Rights and permissions are documented: permissionStatus "granted" with a named
                rightsHolder and a permissionReference (a letter, licence or contract on file).
                Only VERIFIED songs may play inside BhaktiSwaram (click-to-load YouTube player
                or a licensed audio file).
  NEEDS REVIEW  The source exists and is published by a channel that may hold the rights
                (a record label's channel, or an artist's or organisation's own channel), but
                ownership/authority is not documented. Listed with title, artist and a link to
                the original upload. Never played on BhaktiSwaram.
  REMOVE        Unauthorised, suspicious or unverified material, a source that is gone, a
                disputed song, or anything a person marked REMOVE. Unpublished: not listed,
                not linked, its page returns 404.

What is NEVER treated as proof of rights:
  * the video being on YouTube, or YouTube allowing embedding;
  * the channel being "official" or having YouTube's verified badge;
  * the channel name containing a label's name.

Fields a person fills in are kept on every refresh (see MANUAL below). Everything else is
recomputed from songs.json, artists.json, albums.json and, when present, the YouTube
oEmbed check in scripts/rights/youtube-check.json.

  python3 scripts/rights/build-rights.py                  # refresh rights.json + songs.json
  python3 scripts/rights/build-rights.py --csv out.csv    # also export the audit spreadsheet
  python3 scripts/rights/build-rights.py --dry            # report only, write nothing
"""
import csv, json, os, re, sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
C = lambda *p: os.path.join(ROOT, 'src', 'content', *p)
CHECK_FILE = os.path.join(ROOT, 'scripts', 'rights', 'youtube-check.json')
FIRST_CHECK = '2026-12-01'  # oEmbed check done when the songs were imported

VERIFIED, REVIEW, REMOVE = 'VERIFIED', 'NEEDS REVIEW', 'REMOVE'

# Filled in by a person, never inferred. Kept across refreshes.
MANUAL = {
    'composer': None, 'lyricist': None, 'producer': None,
    # Has the channel been confirmed (in writing, or on the label's own website) as an
    # authorised outlet of the rights holder? true / false / null (= not checked)
    'channelAuthorised': None, 'channelAuthorisationEvidence': None,
    # Licensing authority for BhaktiSwaram itself
    'permissionStatus': 'not-requested',   # not-requested | requested | granted | refused
    'rightsHolder': None, 'permissionReference': None, 'permissionScope': None,
    'permissionDate': None, 'permissionExpires': None,
    # Copyright complaint in progress: {"complaintId": "...", "since": "YYYY-MM-DD", "note": "..."}
    'dispute': None,
    # A person's decision after review: "REMOVE" or "NEEDS REVIEW" (overrides automatic flags,
    # but can never make a song VERIFIED - only documented permission can do that)
    'manualStatus': None, 'reviewedBy': None, 'reviewedAt': None,
    'notes': None,
}

# Uploading channel -> kind of uploader and the company its NAME points to.
# Name only: it is not evidence that the channel is authorised or owns the recording.
LABEL, ARTIST, ORG, TOPIC = 'label', 'artist', 'organisation', 'auto-generated'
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


def load_checks():
    """Optional fresh YouTube oEmbed results, keyed by video id:
    {"<videoId>": {"checkedAt", "available", "embeddable", "title", "channelName", "channelUrl"}}"""
    if not os.path.exists(CHECK_FILE):
        return {}
    data = json.load(open(CHECK_FILE, encoding='utf-8'))
    return data.get('videos', data)


def decide(s, kind, label, check, man):
    """Returns (status, reasons, removeFlags). removeFlags are automatic reasons for REMOVE."""
    flags = []
    if kind == TOPIC:
        flags.append('YouTube auto-generated "Topic" channel: distributor and rights holder not named')
    if kind == 'unknown':
        flags.append('Uploader not identified as a label, artist or organisation channel')
    if kind == LABEL and not label:
        flags.append('Channel name does not identify any record label')
    if s.get('sourceChannel') in FILM_RISK_CHANNELS:
        flags.append('Film/pop label channel: may be a film soundtrack rather than a devotional release')
    if JUNK.search(s['title']):
        flags.append('Title looks like a remix, cover, link or social clip')
    if s.get('review') and not str(s.get('review')).startswith('Rights audit:'):
        flags.append('Held from the site by the catalogue review: ' + s['review'])
    if not s.get('youtubeId') and not s.get('audioUrl'):
        flags.append('No source')
    if check and check.get('available') is False:
        flags.append('Video is no longer available on YouTube (checked ' + str(check.get('checkedAt')) + ')')

    granted = (man['permissionStatus'] == 'granted' and man['rightsHolder'] and man['permissionReference'])
    playable_source = s.get('audioUrl') or (s.get('youtubeId') and not (check and check.get('embeddable') is False))

    if man['dispute']:
        return REMOVE, ['Disabled while a copyright complaint is investigated (' + str(man['dispute'].get('complaintId')) + ')'], flags
    if man['permissionStatus'] == 'refused':
        return REMOVE, ['Rights holder refused permission'], flags
    if man['manualStatus'] == REMOVE:
        return REMOVE, ['Marked REMOVE after review' + (': ' + man['notes'] if man['notes'] else '')], flags
    if granted and playable_source and not (check and check.get('available') is False):
        return VERIFIED, ['Permission documented: ' + str(man['permissionReference'])], flags
    if man['manualStatus'] == REVIEW and not (check and check.get('available') is False):
        return REVIEW, ['Reviewed by a person; rights not yet documented'], flags
    if flags:
        return REMOVE, flags, flags
    reasons = ['No written permission or licence on file']
    if kind == LABEL:
        reasons.append(f'Uploaded by a channel whose name points to {label}; not confirmed as the rights holder or an authorised outlet')
    else:
        reasons.append("Uploaded by the artist's/organisation's own channel; ownership of the recording not confirmed")
    return REVIEW, reasons, flags


def main():
    dry = '--dry' in sys.argv
    songs_doc = json.load(open(C('songs.json'), encoding='utf-8'))
    songs = songs_doc['songs']
    artists = {a['id']: a for a in json.load(open(C('artists.json'), encoding='utf-8'))['artists']}
    albums = {a['id']: a for a in json.load(open(C('albums.json'), encoding='utf-8'))['albums']}
    checks = load_checks()
    old = {}
    if os.path.exists(C('rights.json')):
        for r in json.load(open(C('rights.json'), encoding='utf-8'))['songs']:
            old[r['id']] = r

    out = []
    for s in songs:
        prev = old.get(s['id'], {})
        man = {k: prev.get(k, d) for k, d in MANUAL.items()}
        # migrate the first register's fields
        if prev.get('reviewStatus') == 'disabled' and not man['manualStatus']:
            man['manualStatus'] = REMOVE
        check = checks.get(s.get('youtubeId') or '', None)
        # classify by the channel YouTube itself reports for the video, when we have it
        kind, label = channel_info((check or {}).get('channelName') or s.get('sourceChannel'))
        status, reasons, flags = decide(s, kind, label, check, man)
        singers = [artists[a]['name'] for a in s['artistIds'] if a in artists and not artists[a].get('label')]
        yt = s.get('youtubeId')
        rec = {
            'id': s['id'],
            'title': s['title'],
            'singers': singers,
            'composer': man['composer'],
            'lyricist': man['lyricist'],
            'album': albums.get(s.get('albumId'), {}).get('title') if s.get('albumId') else None,
            'producer': man['producer'],
            'sourceUrl': f'https://www.youtube.com/watch?v={yt}' if yt else s.get('audioUrl'),
            'channelName': (check or {}).get('channelName') or s.get('sourceChannel'),
            'channelUrl': (check or {}).get('channelUrl'),
            'channelKind': kind,
            'labelFromChannelName': label,
            'channelAuthorised': man['channelAuthorised'],
            'channelAuthorisationEvidence': man['channelAuthorisationEvidence'],
            'embedding': ({'enabled': (check or {}).get('embeddable', True), 'available': (check or {}).get('available', True),
                           'checkedAt': (check or {}).get('checkedAt', FIRST_CHECK), 'method': 'YouTube oEmbed'} if yt else None),
            'permissionStatus': man['permissionStatus'],
            'rightsHolder': man['rightsHolder'],
            'permissionReference': man['permissionReference'],
            'permissionScope': man['permissionScope'],
            'permissionDate': man['permissionDate'],
            'permissionExpires': man['permissionExpires'],
            'dispute': man['dispute'],
            'manualStatus': man['manualStatus'],
            'reviewedBy': man['reviewedBy'],
            'reviewedAt': man['reviewedAt'],
            'notes': man['notes'],
            'status': status,
            'statusReasons': reasons,
            'flags': flags,
        }
        out.append(rec)

    # ---- apply to songs.json -------------------------------------------------------------
    by_id = {r['id']: r for r in out}
    changed = 0
    for s in songs:
        r = by_id[s['id']]
        before = (s.get('published', True), s.get('rights'), s.get('review'), s.get('license'), s.get('sourceChannel'))
        s.pop('rights', None)
        s.pop('license', None)  # old generic "streamed via YouTube" note: never a licence statement
        if r['channelName'] and s.get('youtubeId'):
            s['sourceChannel'] = r['channelName']  # attribution as YouTube reports it
        if r['status'] == VERIFIED:
            s['rights'] = 'verified'
            s['license'] = r['rightsHolder']
        if r['status'] == REMOVE:
            s['published'] = False
            if not s.get('review') or str(s.get('review')).startswith('Rights audit:'):
                s['review'] = 'Rights audit: ' + r['statusReasons'][0]
        else:
            s.pop('published', None)
            if str(s.get('review', '')).startswith('Rights audit:'):
                s.pop('review', None)
            if s.get('review'):  # held by the catalogue review and reinstated by a person
                s.pop('review', None)
        if (s.get('published', True), s.get('rights'), s.get('review'), s.get('license'), s.get('sourceChannel')) != before:
            changed += 1

    counts = Counter(r['status'] for r in out)
    print(f"{len(out)} songs: " + ', '.join(f'{k} {counts.get(k, 0)}' for k in (VERIFIED, REVIEW, REMOVE)) + f'; songs.json entries changed: {changed}')
    if dry:
        return

    doc = {
        '_readme': [
            'BhaktiSwaram music source database. One record per song in songs.json. NOT shipped to the website (only the status is copied into songs.json).',
            'status: VERIFIED (permission documented: permissionStatus granted + rightsHolder + permissionReference) | NEEDS REVIEW (source exists, authority not documented; listed with an external link, never played) | REMOVE (unpublished).',
            'Fill in by hand: composer, lyricist, producer, channelAuthorised (+ evidence), permissionStatus, rightsHolder, permissionReference, permissionScope, permissionDate, permissionExpires, dispute, manualStatus, reviewedBy, reviewedAt, notes.',
            'YouTube availability, embedding being allowed, an "official" channel or a verified badge are NOT permission and NOT proof of ownership.',
            'channelName/labelFromChannelName come from the channel name only. channelAuthorised stays null until confirmed with evidence.',
            'After any edit run: python3 scripts/rights/build-rights.py (then npm run build).',
        ],
        'songs': out,
    }
    with open(C('rights.json'), 'w', encoding='utf-8') as f:
        f.write('{\n  "_readme": ' + json.dumps(doc['_readme'], ensure_ascii=False) + ',\n')
        f.write('  "songs": [\n' + ',\n'.join('    ' + json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in out) + '\n  ]\n}\n')

    # songs.json keeps its one-song-per-line layout
    with open(C('songs.json'), 'w', encoding='utf-8') as f:
        f.write('{\n  "songs": [\n' + ',\n'.join('    ' + json.dumps(s, ensure_ascii=False, separators=(',', ':')) for s in songs) + '\n  ]\n}\n')

    if '--csv' in sys.argv:
        path = sys.argv[sys.argv.index('--csv') + 1]
        cols = [('Song id', 'id'), ('Song title', 'title'), ('Singer', 'singers'), ('Composer', 'composer'),
                ('Lyricist', 'lyricist'), ('Album', 'album'), ('Recording producer', 'producer'),
                ('Original YouTube video URL', 'sourceUrl'), ('YouTube channel name', 'channelName'),
                ('Channel URL', 'channelUrl'), ('Channel kind (from name)', 'channelKind'),
                ('Label named in channel', 'labelFromChannelName'),
                ('Channel verified as authorised source', 'channelAuthorised'),
                ('Embedding enabled', 'embedding'), ('Written permission / licence', 'permissionStatus'),
                ('Rights holder', 'rightsHolder'), ('Permission reference', 'permissionReference'),
                ('Verification status', 'status'), ('Why', 'statusReasons'), ('Notes', 'notes')]

        def cell(r, k):
            v = r[k]
            if k == 'channelAuthorised':
                return 'Not confirmed' if v is None else ('Yes' if v else 'No')
            if k == 'embedding':
                return '' if not v else (('Yes' if v['enabled'] else 'No') + f" (checked {v['checkedAt']})")
            if k == 'channelUrl':
                return v or 'Not recorded yet'
            if isinstance(v, list):
                return ' | '.join(v) if k == 'statusReasons' else ', '.join(v)
            return '' if v is None else v
        with open(path, 'w', newline='', encoding='utf-8-sig') as f:
            w = csv.writer(f)
            w.writerow([c for c, _ in cols])
            order = {VERIFIED: 0, REMOVE: 1, REVIEW: 2}
            for r in sorted(out, key=lambda r: order[r['status']]):
                w.writerow([cell(r, k) for _, k in cols])
        print('CSV written to', path)


if __name__ == '__main__':
    main()
