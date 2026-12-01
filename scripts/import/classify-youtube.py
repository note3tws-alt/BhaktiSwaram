"""Turn a raw YouTube export ([id,title,channel,channelId,sec,query]) into BhaktiSwaram songs.
Usage: python3 scripts/import/classify-youtube.py raw.json
Keeps only official-label uploads that look devotional, classifies deity/language/category/singer."""
import json, re, sys, unicodedata
from collections import Counter

ROOT = __file__.rsplit('/scripts/', 1)[0]
raw = json.load(open(sys.argv[1]))
SKIP_CHANNELS = {'Amma - Topic', 'Release - Topic'}

DEITY_KW = {
 'ayyappa': r'ayyapp|ayyapan|ayyan\b|sabari|harivarasanam|manikand|pamba|sannidhanam|sast(h)?a\b|swamiye|saranam|makara ?vilakk|karuppu ?swam|അയ്യപ്പ|അയ്യൻ|ശബരി|ஐயப்ப|అయ్యప్ప|ಅಯ್ಯಪ್ಪ',
 'ganapathi': r'ganap|ganes|gananayak|vinaya|pillaiyar|gajanan|vighnesh|ഗണപതി|ഗണേശ|விநாயக|பிள்ளையார்|గణప|గణేశ|ಗಣಪ|ಗಣೇಶ|गणेश|गणपति',
 'krishna': r'krishn|guruvay|kanna\b|kannan|unnikann|govind|gopal|radhe|radha\b|keshav|murali|ambadi|vrindav|banke|shyam|kanha|ഗുരുവായൂ|കൃഷ്ണ|കണ്ണ|கிருஷ்ண|கண்ண|కృష్ణ|ಕೃಷ್ಣ|कृष्ण|श्याम|गोविंद|राधे',
 'shiva': r'\bshiv|\bsiva|mahadev|shankar|sankara|namah shivaya|nataraj|vaikom|vaikkath|ettumanoor|kailas|bhole|mahakal|rudra|eeswar|easwar|shivaratri|ശിവ|ശങ്കര|சிவ|ఈశ్వర|శివ|ಶಿವ|शिव|महादेव|भोले',
 'murugan': r'murug|subramany|subrahman|karthikey|kartikey|skand|palani|\bvel\b|shanmukh|kandha|kanda\b|arumuga|thiruchendur|swamimalai|മുരുക|சுப்ரமண|முருக|கந்த|வேல|ಸುಬ್ರಹ್ಮಣ್ಯ|మురుగ|సుబ్రహ్మణ్య',
 'hanuman': r'hanum|anjaney|bajrang|maruti|maruthi|ഹനുമാ|அனும|ஹனும|ஆஞ்சநேய|హనుమ|ఆంజనేయ|ಹನುಮ|ಆಂಜನೇಯ|हनुमान|बजरंग',
 'rama': r'\bs?sree ?rama\b|\bsri ?rama\b|\brama\b|\bram\b|\braman\b|raghu|ramayan|sita ?ram|ayodhya|രാമ|ராம|రామ|ರಾಮ|राम',
 'vishnu': r'thrikkakkar|vamana|വാമന|തൃക്കാക്കര|vishnu|narayan|padmanabh|venkatesw|venkatesh|balaji|srinivas|narasimh|narasimha|tirupati|thirupathi|perumal|sudarshan|govinda ?govinda|വിഷ്ണു|നാരായണ|பெருமாள்|வெங்கட|నారాయణ|వెంకటేశ|శ్రీనివాస|నరసింహ|ವೆಂಕಟೇಶ|विष्णु|नारायण',
 'devi': r'devi|\bamma\b|ammae|amme|bhagavat|bhagwat|durga|\bkali|bhadrakal|chottanikk|attukal|aattukal|kodungall|mookambik|lakshmi|laxmi|saraswat|parvat|ambika|ambe\b|amman\b|mariamm|meenaksh|kamaksh|karumari|\bmata\b|\bmaa\b|sherawal|vaishno|chamund|lalitha|navarath|navaratri|kadampuzha|kadambuzha|mahishasura|aigiri|annapoorn|ദേവി|അമ്മ|ഭഗവതി|அம்ம|தேவி|அம்பிகை|దేవి|అమ్మ|లక్ష్మ|ದೇವಿ|ಅಮ್ಮ|माँ|माता|दुर्गा|लक्ष्मी',
 'others': r'onam|ഓണ|maveli|mahabali|മാവേലി|vishu|വിഷു|\bsai\b|saibaba|shirdi|dattat|nagaraj|naga ?devat|navagrah|guru ?vandan|shani|surya|ayyanar|karuppa|muthappan|sai ram|साई|ಸಾಯಿ|సాయి|சாய்',
}
QUERY_DEITY = {'sabarimala':'ayyappa','guruvayurappan':'krishna','attukal':'devi','chottanikkara':'devi','bhagavathi':'devi','saraswathi':'devi','lakshmi':'devi','kodungallur':'devi','narasimha':'vishnu','sai baba':'others','nagaraja':'others','dattatreya':'others','sree rama':'rama'}
NON_HINDU = r'jesus|christ|church|yesu|mathav|kristh|allah|mappila|islam|\bnabi\b|eesho|ക്രിസ്|യേശു'
DEVOTIONAL = r'onam|ഓണ|vishu|വിഷു|maveli|kani|devotion|bhakt|bhajan|bhakti|bakthi|mantra|stotra|sthothr|stuti|sthuthi|aarti|aarathi|harathi|kirtan|keerth|chalisa|suprabhat|ashtak|kavach|namavali|sahasranam|slok|shlok|god|swamy|swami|temple|kshethra|kshetra|bhagavan|bhagwan|prayer|pooja|puja|harinam|nama|' + '|'.join(DEITY_KW.values())
FILM = r'\(from |banger|\bindie\b|pranaya|\bmovie\b|\bfilm\b|full video song|trailer|teaser|official video|item song|\bbgm\b|remix|dj\b|bass boosted|lofi|slowed|8d audio|#shorts'
SECULAR_LABELS = {'Muzik247','Satyam Audios','Saregama Malayalam','Saina Music','Manorama Music Songs','Sony Music Malayalam','T-Series','Think Music India','East Coast Audio Entertainments','Millennium Audios','Goodwill Entertainments','Mathrubhumi Music','Johny Sagariga Malayalam'}
GENERAL_CHANNELS = {'Muzik247','T-Series','Think Music India','Sony Music Malayalam','Saregama Tamil','Ayngaran Music','Tips Bhakti Prem','Saregama Carnatic Classical'}

SINGERS = [
 ('kj-yesudas','K. J. Yesudas',r'yesudas|yesudhas|k\.? ?j\.? ?y|dasettan|ഗാനഗന്ധർവ്വൻ|യേശുദാസ്|ஜேசுதாஸ்'),
 ('mg-sreekumar','M. G. Sreekumar',r'm\.? ?g\.? ?s(h)?reekumar|mg sree|എം ജി ശ്രീകുമാ'),
 ('p-jayachandran','P. Jayachandran',r'jayachandran|ജയചന്ദ്ര'),
 ('ks-chithra','K. S. Chithra',r'chithra|chitra\b|ചിത്ര'),
 ('sujatha-mohan','Sujatha Mohan',r'sujatha'),
 ('madhu-balakrishnan','Madhu Balakrishnan',r'madhu ?balakrishnan'),
 ('unni-menon','Unni Menon',r'unni ?menon'),
 ('veeramani-raju','Veeramani Raju',r'veeramani'),
 ('kalabhavan-mani','Kalabhavan Mani',r'kalabhavan ?mani'),
 ('biju-narayanan','Biju Narayanan',r'biju ?narayan'),
 ('vidhu-prathap','Vidhu Prathap',r'vidhu ?prat'),
 ('ganesh-sundaram','Ganesh Sundaram',r'ganesh ?sundaram'),
 ('p-unnikrishnan','P. Unnikrishnan',r'unnikrishnan'),
 ('s-janaki','S. Janaki',r's\.? ?janaki|janakiamma'),
 ('p-susheela','P. Susheela',r'susheela|suseela'),
 ('vani-jairam','Vani Jairam',r'vani ?jairam|vani ?jayaram'),
 ('spb','S. P. Balasubrahmanyam',r's\.? ?p\.? ?b\b|balasubrahman|balasubramani|spb'),
 ('tm-soundararajan','T. M. Soundararajan',r't\.? ?m\.? ?s\b|soundarajan|soundararajan'),
 ('sirkazhi-govindarajan','Sirkazhi Govindarajan',r'sirkazhi|seerkazhi'),
 ('ls-eswari','L. R. Eswari',r'eswari'),
 ('mahanadhi-shobana','Mahanadhi Shobana',r'mahanadhi'),
 ('pushpavanam-kuppusamy','Pushpavanam Kuppusamy',r'pushpavanam'),
 ('soolamangalam-sisters','Soolamangalam Sisters',r'soolamangalam|sulamangalam'),
 ('bombay-saradha','Bombay Saradha',r'bombay ?sara'),
 ('sooryagayathri','Sooryagayathri',r'soorya ?gayat|surya ?gayat'),
 ('hariharan','Hariharan',r'hariharan'),
 ('shankar-mahadevan','Shankar Mahadevan',r'shankar ?mahadevan'),
 ('anuradha-paudwal','Anuradha Paudwal',r'anuradha ?paudwal|anuradha ?podwal'),
 ('hariom-sharan','Hari Om Sharan',r'hari ?om ?sharan'),
 ('anup-jalota','Anup Jalota',r'anup ?jalota'),
 ('gulshan-kumar','Gulshan Kumar',r'gulshan'),
 ('sonu-nigam','Sonu Nigam',r'sonu ?nigam'),
 ('kailash-kher','Kailash Kher',r'kailash ?kher'),
 ('lata-mangeshkar','Lata Mangeshkar',r'lata ?mangeshkar'),
 ('narendra-chanchal','Narendra Chanchal',r'narendra ?chanchal'),
 ('suresh-wadkar','Suresh Wadkar',r'suresh ?wadkar'),
 ('sachet-tandon','Sachet Tandon',r'sachet'),
 ('jagjit-singh','Jagjit Singh',r'jagjit'),
 ('kavita-paudwal','Kavita Paudwal',r'kavita ?paudwal'),
 ('madhusmita','Madhusmita',r'madhusmita'),
 ('sudha-ragunathan','Sudha Ragunathan',r'sudha ?ragunathan'),
 ('bombay-jayashri','Bombay Jayashri',r'bombay ?jayashri'),
 ('ms-subbulakshmi','M. S. Subbulakshmi',r'subbulakshmi'),
 ('priya-sisters','Priya Sisters',r'priya ?sisters'),
 ('manjula-gururaj','Manjula Gururaj',r'manjula ?gururaj'),
 ('rajkumar-bharathi','Rajkumar Bharathi',r'rajkumar ?bharathi'),
 ('ps-divya','P. S. Divya',r'\bdivya\b'),
 ('mano','Mano',r'\bmano\b'),
 ('rahul-vellal','Rahul Vellal',r'rahul ?vellal'),
 ('raghuram-manikandan','Raghuram Manikandan',r'raghuram'),
 ('swetha-ashok','Swetha Ashok',r'swetha ?ashok'),
 ('kalyani-menon','Kalyani Menon',r'kalyani ?menon'),
 ('sudeep-kumar','Sudeep Kumar',r'sudeep ?kumar'),
 ('jayan-jaya-vijaya','Jaya Vijaya',r'jaya ?vijaya|jayan \(jaya'),
 ('venu-gopal-g','G. Venugopal',r'g\.? ?venugopal'),
 ('pandalam-balan','Pandalam Balan',r'pandalam ?balan'),
 ('prakash-jathavedan','Prakash Jathavedan',r'jathavedan'),
 ('kavalam-sreekumar','Kavalam Sreekumar',r'kavalam'),
 ('sreya-jayadeep','Sreya Jayadeep',r'sreya ?jayadeep|shreya ?jayadeep'),
 ('abhijith-kollam','Abhijith Kollam',r'abhijith ?kollam'),
 ('sreenivas','Srinivas',r'\bsrinivas\b'),
 ('kavya-ajit','Kavya Ajit',r'kavya ?ajit'),
 ('sannidhanandan','Sannidhanandan',r'sannidhanandan'),
 ('ramesh-narayan','Ramesh Narayan',r'ramesh ?narayan'),
]
LABEL = {
 'MC Audios And Videos Malayalam':('mc-audios','MC Audios'),'mcaudiosindia':('mc-audios','MC Audios'),'MC Audios Ayyappa Devotional Songs':('mc-audios','MC Audios'),'MC Audios Devotional Songs':('mc-audios','MC Audios'),'mcvideostamil':('mc-audios','MC Audios'),
 'CL Records Bhakthi Malar':('cl-records','CL Records'),'CL Records Music Company':('cl-records','CL Records'),'CL Records Indian Devotional Songs':('cl-records','CL Records'),
}
COLLECTION_TAGS = {
 'morning': r'suprabhat|morning|pulari|പുലരി|ഉണരൂ|unaroo|kaikoopi|dawn|usha ?pooja|ഉഷഃ|nirmalyam|നിർമ്മാല്യ|prabhatha',
 'evening': r'sandhya|സന്ധ്യ|evening|deeparadhana|ദീപാരാധന|namajap|നാമജപ|lullaby|harivarasanam|ഹരിവരാസനം|aarti|aarathi|arati|harathi|ആരതി',
 'sabarimala': r'sabari|ശബരി|sannidhan|സന്നിധാന|pamba|പമ്പ|erumeli|എരുമേലി|makara ?vilak|makara ?jyothi|മകരവിളക്ക|pathinettam|18 steps|പതിനെട്ടാം|irumudi|ഇരുമുടി|swamiye saranam|ponnambalamedu|kanni ?swam|mala ?kayar|മലകയറ|harivarasanam|ഹരിവരാസനം',
 'mandala': r'mandala|മണ്ഡല|vratham|വ്രത|kettu ?nira|irumudi|ഇരുമുടി|\bmaala\b|മാലയിട|kanni ?swam',
 'vishu': r'vishu|വിഷു|kani ?kan|vishukkani|കണികാ|kanikkonna|konna ?poo|കൊന്നപ്പൂ',
 'onam': r'onam|ഓണ|thiruvonam|vamana|വാമന|maveli|mahabali|മാവേലി|thrikkakkara|തൃക്കാക്കര|athappoo|pookkalam',
 'navaratri': r'navarat|നവരാത്രി|saraswat|സരസ്വതി|vidyarambh|വിദ്യാരംഭ|durga|ദുർഗ|mookambika|മൂകാംബിക|vijayadashami|dussehra|golu|mahishasura|aigiri|chamundi|navadurga',
 'shivaratri': r'shivarat|sivarat|ശിവരാത്രി|mahashiv|maha shiv|tandav|panchakshar|namah ?shiva|namashivaya|നമഃശിവായ|rudra|bilva|lingashtak',
 'bhajan': r'bhajan|ഭജന|namajap|നാമജപ|keerthan|കീർത്തന|kirtan|sankeerth|harinam|hare rama hare krishna',
 'harivarasanam': r'harivarasanam|ഹരിവരാസനം',
}
def collection_tags(text, deity, lang):
    tl = text.lower()
    tags = {k for k, p in COLLECTION_TAGS.items() if re.search(p, tl)}
    if deity == 'ayyappa' and lang == 'malayalam': tags.add('mandala')
    if 'harivarasanam' in tags: tags.add('sabarimala')
    return tags

def slug(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+','-',s).strip('-')

def script_lang(t):
    if re.search(r'[ഀ-ൿ]', t): return 'malayalam'
    if re.search(r'[஀-௿]', t): return 'tamil'
    if re.search(r'[ఀ-౿]', t): return 'telugu'
    if re.search(r'[ಀ-೿]', t): return 'kannada'
    return None
def lang_of(t, ch, q):
    tl = t.lower()
    for k,l in [('malayalam','malayalam'),('tamil','tamil'),('telugu','telugu'),('kannada','kannada'),('hindi','hindi'),('sanskrit','sanskrit')]:
        if k in tl: return l
    s = script_lang(t)
    if s: return s
    if re.search(r'[ऀ-ॿ]', t): return 'hindi'
    if re.search(r'stotra|sthothr|mantra|suktam|sahasranam|ashtakam|chalisa', tl) and 'chalisa' not in tl: return 'sanskrit'
    if 'chalisa' in tl: return 'hindi'
    if re.search(r'malayalam|kerala|manorama|sargam|cl records|mc audios and videos|mcaudiosindia|audiotracs|nandagovindam|chithra|jayasindoor', ch.lower()): return 'malayalam'
    if re.search(r'tamil|mcvideostamil|giri|inreco|abirami|vijay musical|symphony|ayngaran', ch.lower()): return 'tamil'
    if re.search(r'kannada', ch.lower()): return 'kannada'
    if re.search(r'amulya|aditya', ch.lower()): return 'telugu'
    if re.search(r't-series|rajshri|shemaroo|times music|tips|ultra|isha', ch.lower()): return 'hindi'
    if 'malayalam' in q: return 'malayalam'
    if 'tamil' in q: return 'tamil'
    return 'hindi'

def category_of(tl):
    if re.search(r'suprabhat', tl): return 'suprabhatam'
    if re.search(r'aarti|aarathi|harathi|arati', tl): return 'aarti'
    if re.search(r'mantra|chant|108|namavali|gayatri|gayathri|suktam|om namah', tl): return 'mantra'
    if re.search(r'stotra|sthothr|stuti|sthuthi|ashtak|kavach|chalisa|sahasranam|slok|shlok|harivarasanam|tandav|mahatmyam|mardini', tl): return 'stotram'
    if re.search(r'keerth|kirtan|kriti|krithi|thyagaraja|carnatic|annamacharya', tl): return 'keerthanam'
    if re.search(r'bhajan', tl): return 'bhajan'
    return 'song'

GENERIC = re.compile(r'devotional|devotion|bhakt|bakthi|bhakthi|hindu|songs?\b|video|lyric|audio|jukebox|official|full|\bhd\b|4k|malayalam|tamil|telugu|kannada|hindi|special|latest|super ?hit|superhit|evergreen|popular|powerful|top\b|best\b|new\b|non ?stop|channel|music|records|series|vol\b|volume|#', re.I)
def clean_title(t, ch):
    t = re.sub(r'\s+', ' ', t).strip()
    segs = [s.strip(' -–|:,.') for s in re.split(r'\s*[|｜]\s*|\s+[-–]\s+|\s+I\s+', t) if s.strip(' -–|:,.')]
    native = next((s for s in segs if script_lang(s) or re.search(r'[ऀ-ॿ]', s)), None)
    latin = [s for s in segs if not (script_lang(s) or re.search(r'[ऀ-ॿ]', s))]
    singer_re = '|'.join(p for _,_,p in SINGERS)
    good = [s for s in latin if not GENERIC.search(s) and not re.search(singer_re, s, re.I) and s.lower() != ch.lower() and len(s) >= 3]
    title = good[0] if good else (native or (latin[0] if latin else t))
    title = re.sub(r'\s*[\(\[](official|lyrical|lyric|video|audio|full|hd)[^\)\]]*[\)\]]', '', title, flags=re.I).strip(' -–|:')
    if title.isupper() or title.islower(): title = title.title()
    if len(title) > 70: title = title[:67].rsplit(' ',1)[0] + '…'
    if native:
        native = re.sub(r'[\(\[].*?[\)\]]','',native).strip()
        if len(native) > 60: native = native[:57].rsplit(' ',1)[0] + '…'
    return title, native

def deity_of(t, q):
    tl = t.lower()
    scores = Counter()
    for d, pat in DEITY_KW.items():
        m = list(re.finditer(pat, tl))
        if m: scores[d] = len(m) * 10 - min(x.start() for x in m) / 100
    if scores:
        # Hanuman Chalisa mentions Rama; Ayyappa songs mention 'amma'/'swamy': prefer the top score
        return scores.most_common(1)[0][0], True
    for k, d in QUERY_DEITY.items():
        if k in q: return d, False
    for d in DEITY_KW:
        if q.startswith(d) or q.startswith({'ganapathi':'ganapathi','krishna':'krishna'}.get(d, d)): return d, False
    first = q.split()[0] if q else ''
    m = {'ayyappa':'ayyappa','ganapathi':'ganapathi','krishna':'krishna','shiva':'shiva','devi':'devi','murugan':'murugan','vishnu':'vishnu','hanuman':'hanuman'}.get(first)
    return (m, False) if m else (None, False)

songs_doc = json.load(open(f'{ROOT}/src/content/songs.json'))
artists_doc = json.load(open(f'{ROOT}/src/content/artists.json'))
existing_yt = {s.get('youtubeId') for s in songs_doc['songs']}
used_ids = {s['id'] for s in songs_doc['songs']}
artist_ids = {a['id'] for a in artists_doc['artists']}
new_artists = {}
out, skipped = [], Counter()
seen_titles = Counter()
for vid, t, ch, chId, sec, q in raw:
    if vid in existing_yt: skipped['dup'] += 1; continue
    if ch in SKIP_CHANNELS: skipped['unverifiable topic channel'] += 1; continue
    existing_yt.add(vid)
    tl = t.lower()
    if re.search(NON_HINDU, tl): skipped['non-hindu'] += 1; continue
    if re.search(FILM, tl): skipped['film/remix'] += 1; continue
    if not re.search(DEVOTIONAL, tl): skipped['not devotional'] += 1; continue
    deity, explicit = deity_of(t, q)
    if ch in GENERAL_CHANNELS and not explicit: skipped['general channel, no deity'] += 1; continue
    if not deity: skipped['no deity'] += 1; continue
    title, native = clean_title(t, ch)
    singers = [(i, n) for i, n, p in SINGERS if re.search(p, t, re.I)][:2]
    if not singers:
        lid, lname = LABEL.get(ch, (slug(ch), ch))
        singers = [(lid, lname)]
    for i, n in singers:
        if i not in artist_ids and i not in new_artists: new_artists[i] = n
    lang = lang_of(t, ch, q)
    cat = category_of(tl)
    base = slug(title)[:48] or f'{deity}-song'
    sid = f'{base}-{vid[:6].lower().replace("_","x").replace("-","x")}'
    while sid in used_ids: sid += 'x'
    used_ids.add(sid)
    if ch in SECULAR_LABELS and deity == 'others': skipped['secular festival song'] += 1; continue
    tags = sorted(collection_tags(t, deity, lang) | {w for w in re.findall(r'[a-z]{4,}', tl) if w in {'sabarimala','guruvayur','guruvayoor','attukal','chottanikkara','kodungallur','mookambika','palani','tirupati','shivaratri','navaratri','vishu','onam','janmashtami','ganesh','chaturthi','mandala','makaravilakku','ekadashi','thaipusam','pongal','diwali','karthika','harivarasanam','morning','evening','lullaby','temple','classical','carnatic','folk'}})
    out.append({
        'id': sid, 'title': title, **({'titleNative': native} if native and native != title else {}),
        'deity': deity, 'artistIds': [i for i, _ in singers], 'language': lang, 'durationSec': int(sec),
        'category': cat, 'tags': tags, 'youtubeId': vid, 'featured': False, 'published': True, 'isDemo': False,
        'plays': 0, 'addedAt': '2026-12-01', 'sourceChannel': ch,
        'license': f"Streamed via YouTube's official embedded player from the {ch} channel. All rights belong to the owner.",
    })
print('kept', len(out), dict(skipped))
print('deity', Counter(s['deity'] for s in out))
print('lang', Counter(s['language'] for s in out))
print('cat', Counter(s['category'] for s in out))
print('new artists', len(new_artists))
json.dump({'songs': out, 'artists': [{'id': i, 'name': n} for i, n in new_artists.items()]}, open(sys.argv[2] if len(sys.argv) > 2 else 'yt_classified.json','w'), ensure_ascii=False, indent=1)
