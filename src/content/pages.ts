/**
 * Text of the information pages (About, Contact, Privacy, Terms, Copyright, Suggest a song)
 * in English and Malayalam. Kept as data so the wording can be edited without touching layout.
 *
 * Rules for this file: describe only what the site really does, never invent contact
 * details, addresses or claims about the organisation.
 */
export type PageSlug = 'about' | 'contact' | 'privacy-policy' | 'terms' | 'copyright' | 'suggest-a-song';

export interface PageBlock {
  heading: string;
  paragraphs?: string[];
  list?: string[];
}
export interface PageText {
  title: string;
  intro: string;
  blocks: PageBlock[];
}
export interface InfoPageContent {
  slug: PageSlug;
  path: string;
  updated?: string;
  seoTitle: string;
  seoDescription: string;
  en: PageText;
  ml: PageText;
}

const UPDATED = '2026-12-01';

export const infoPages: Record<PageSlug, InfoPageContent> = {
  about: {
    slug: 'about',
    path: '/about',
    seoTitle: 'About BhaktiSwaram – Malayalam Devotional Songs',
    seoDescription: 'Why BhaktiSwaram exists, what it offers, its roots in Kerala’s devotional traditions and how every song is credited to the official channel that published it.',
    en: {
      title: 'About BhaktiSwaram',
      intro: 'ഭക്തിസ്വരം – the voice of devotion. A calm place to listen to Malayalam and Indian devotional music.',
      blocks: [
        {
          heading: 'Our story',
          paragraphs: [
            'Devotional songs are part of daily life in Kerala: the suprabhatam at dawn, namajapam at dusk, Ayyappa songs through the Mandala season, and keerthanams at every festival. Yet these songs are scattered across many channels and apps, mixed with unrelated videos and hard to find again.',
            'BhaktiSwaram began as a simple idea: gather these songs in one peaceful place, organised by deity, festival and time of day, so that anyone can find the right song in a few taps.',
          ],
        },
        {
          heading: 'Our mission',
          paragraphs: [
            'To make devotional music easy to find and pleasant to listen to, while giving full credit to the artists, labels and temples that create and publish it.',
          ],
        },
        {
          heading: 'Why BhaktiSwaram',
          list: [
            'Songs organised by deity, language, festival and time of day, with Malayalam first.',
            'Search in English or Malayalam script, including common spelling variations.',
            'Continuous playback, queues, favourites, your own playlists, a sleep timer and WhatsApp sharing.',
            'An English and Malayalam interface, made to work well on phones.',
            'No sign-up: favourites and playlists stay in your own browser.',
          ],
        },
        {
          heading: 'Rooted in Kerala’s traditions',
          paragraphs: [
            'Collections follow the Kerala devotional calendar – Mandala–Makaravilakku, Vishu, Onam, Navaratri and Shivaratri – and the daily rhythm of morning and evening prayer. Malayalam songs come first, alongside Sanskrit stotrams and devotional music in Tamil, Hindi, Telugu and Kannada.',
          ],
        },
        {
          heading: 'Our attribution commitment',
          list: [
            'Songs play through YouTube’s official embedded player, streamed from the channel that uploaded them. Views count for that channel and all rights stay with the owner.',
            'Every song page names the source channel. We add songs from official label, artist and temple channels.',
            'We do not download, re-upload or modify recordings.',
            'If you own a recording and want it removed or credited differently, use the copyright request form and we will act on it.',
          ],
        },
      ],
    },
    ml: {
      title: 'ഭക്തിസ്വരത്തെക്കുറിച്ച്',
      intro: 'ഭക്തിസ്വരം – മലയാളം, ഭാരതീയ ഭക്തിഗാനങ്ങൾ ശാന്തമായി കേൾക്കാൻ ഒരിടം.',
      blocks: [
        {
          heading: 'ഞങ്ങളുടെ കഥ',
          paragraphs: [
            'കേരളത്തിന്റെ ദിനചര്യയുടെ ഭാഗമാണ് ഭക്തിഗാനങ്ങൾ: പുലർച്ചെ സുപ്രഭാതം, സന്ധ്യയ്ക്ക് നാമജപം, മണ്ഡലകാലത്ത് അയ്യപ്പഗാനങ്ങൾ, ഓരോ ഉത്സവത്തിനും കീർത്തനങ്ങൾ. എന്നാൽ ഈ പാട്ടുകൾ പല ചാനലുകളിലും ആപ്പുകളിലുമായി ചിതറിക്കിടക്കുന്നു; വീണ്ടും കണ്ടെത്താൻ പ്രയാസവും.',
            'ഈ പാട്ടുകളെല്ലാം ദേവത, ഉത്സവം, സമയം എന്നിവ അനുസരിച്ച് ഒരിടത്ത് ഒരുക്കുക – ആർക്കും ഏതാനും ടാപ്പുകളിൽ വേണ്ട പാട്ട് കണ്ടെത്താൻ – എന്ന ലളിതമായ ആശയത്തിൽ നിന്നാണ് ഭക്തിസ്വരം തുടങ്ങിയത്.',
          ],
        },
        {
          heading: 'ഞങ്ങളുടെ ലക്ഷ്യം',
          paragraphs: [
            'ഭക്തിഗാനങ്ങൾ എളുപ്പം കണ്ടെത്താനും സുഖമായി കേൾക്കാനും സൗകര്യമൊരുക്കുക; ഒപ്പം അവ സൃഷ്ടിക്കുകയും പ്രസിദ്ധീകരിക്കുകയും ചെയ്യുന്ന കലാകാരന്മാർക്കും ലേബലുകൾക്കും ക്ഷേത്രങ്ങൾക്കും പൂർണ അംഗീകാരം നൽകുക.',
          ],
        },
        {
          heading: 'എന്തുകൊണ്ട് ഭക്തിസ്വരം',
          list: [
            'ദേവത, ഭാഷ, ഉത്സവം, സമയം എന്നിവ അനുസരിച്ച് ക്രമീകരിച്ച പാട്ടുകൾ – മലയാളത്തിന് മുൻഗണന.',
            'ഇംഗ്ലീഷിലും മലയാളം ലിപിയിലും തിരയാം; പല അക്ഷരവിന്യാസങ്ങളും തിരിച്ചറിയും.',
            'തുടർച്ചയായ പ്ലേബാക്ക്, ക്യൂ, പ്രിയപ്പെട്ടവ, സ്വന്തം പ്ലേലിസ്റ്റുകൾ, സ്ലീപ് ടൈമർ, വാട്സ്ആപ്പ് ഷെയർ.',
            'ഇംഗ്ലീഷ്, മലയാളം ഇന്റർഫേസ്; ഫോണിൽ സുഗമമായി ഉപയോഗിക്കാം.',
            'രജിസ്ട്രേഷൻ വേണ്ട: പ്രിയപ്പെട്ടവയും പ്ലേലിസ്റ്റുകളും നിങ്ങളുടെ ബ്രൗസറിൽ തന്നെ സൂക്ഷിക്കുന്നു.',
          ],
        },
        {
          heading: 'കേരള പാരമ്പര്യത്തിൽ വേരൂന്നി',
          paragraphs: [
            'മണ്ഡലം–മകരവിളക്ക്, വിഷു, ഓണം, നവരാത്രി, ശിവരാത്രി എന്നിങ്ങനെ കേരളത്തിന്റെ ഭക്തി കലണ്ടറും രാവിലെയും വൈകിട്ടുമുള്ള പ്രാർത്ഥനാ സമയങ്ങളും അനുസരിച്ചാണ് ശേഖരങ്ങൾ. മലയാളം പാട്ടുകൾക്കൊപ്പം സംസ്കൃത സ്തോത്രങ്ങളും തമിഴ്, ഹിന്ദി, തെലുങ്ക്, കന്നഡ ഭക്തിഗാനങ്ങളും ഇവിടെയുണ്ട്.',
          ],
        },
        {
          heading: 'കടപ്പാട് ഉറപ്പാക്കൽ',
          list: [
            'പാട്ടുകൾ അപ്‌ലോഡ് ചെയ്ത ചാനലിൽ നിന്ന് യൂട്യൂബിന്റെ ഔദ്യോഗിക എംബെഡഡ് പ്ലെയർ വഴിയാണ് പ്ലേ ചെയ്യുന്നത്. വ്യൂസ് ആ ചാനലിന് ലഭിക്കും; എല്ലാ അവകാശങ്ങളും ഉടമയ്ക്ക് തന്നെ.',
            'ഓരോ പാട്ടിന്റെ പേജിലും ഉറവിട ചാനലിന്റെ പേര് നൽകിയിട്ടുണ്ട്. ഔദ്യോഗിക ലേബൽ, കലാകാരന്മാർ, ക്ഷേത്രങ്ങൾ എന്നിവരുടെ ചാനലുകളിൽ നിന്നാണ് പാട്ടുകൾ ചേർക്കുന്നത്.',
            'റെക്കോർഡിങ്ങുകൾ ഡൗൺലോഡ് ചെയ്യുകയോ വീണ്ടും അപ്‌ലോഡ് ചെയ്യുകയോ മാറ്റം വരുത്തുകയോ ചെയ്യുന്നില്ല.',
            'നിങ്ങളുടെ റെക്കോർഡിങ് നീക്കം ചെയ്യണമെങ്കിലോ കടപ്പാട് മാറ്റണമെങ്കിലോ പകർപ്പവകാശ അപേക്ഷാ ഫോം ഉപയോഗിക്കുക; ഞങ്ങൾ നടപടിയെടുക്കും.',
          ],
        },
      ],
    },
  },

  contact: {
    slug: 'contact',
    path: '/contact',
    seoTitle: 'Contact BhaktiSwaram',
    seoDescription: 'Send a message to BhaktiSwaram: questions, corrections to song details, copyright requests and song suggestions.',
    en: {
      title: 'Contact us',
      intro: 'Questions, corrections or requests – send us a message with the form below.',
      blocks: [
        {
          heading: 'What to include',
          list: [
            'For a wrong title, singer, deity or language: the link to the song page and what should change.',
            'For a song that will not play: the song page link. We will check the source.',
            'For a copyright or removal request, please use the copyright request option so it reaches the right queue.',
            'Leave an email address only if you would like a reply.',
          ],
        },
      ],
    },
    ml: {
      title: 'ഞങ്ങളെ ബന്ധപ്പെടുക',
      intro: 'സംശയങ്ങൾ, തിരുത്തലുകൾ, അഭ്യർത്ഥനകൾ – താഴെയുള്ള ഫോം വഴി അറിയിക്കൂ.',
      blocks: [
        {
          heading: 'എന്തൊക്കെ ചേർക്കണം',
          list: [
            'തലക്കെട്ട്, ഗായകൻ, ദേവത, ഭാഷ എന്നിവയിൽ തെറ്റുണ്ടെങ്കിൽ: പാട്ടിന്റെ പേജ് ലിങ്കും ശരിയായ വിവരവും.',
            'പാട്ട് പ്ലേ ആകുന്നില്ലെങ്കിൽ: പാട്ടിന്റെ പേജ് ലിങ്ക്. ഞങ്ങൾ ഉറവിടം പരിശോധിക്കും.',
            'പകർപ്പവകാശം / നീക്കം ചെയ്യൽ അപേക്ഷയ്ക്ക് “പകർപ്പവകാശ അപേക്ഷ” എന്ന ഓപ്ഷൻ തിരഞ്ഞെടുക്കുക.',
            'മറുപടി വേണമെങ്കിൽ മാത്രം ഇമെയിൽ നൽകിയാൽ മതി.',
          ],
        },
      ],
    },
  },

  'suggest-a-song': {
    slug: 'suggest-a-song',
    path: '/suggest-a-song',
    seoTitle: 'Suggest a Devotional Song – BhaktiSwaram',
    seoDescription: 'Suggest a Malayalam or Indian devotional song for BhaktiSwaram, or send feedback about the site.',
    en: {
      title: 'Suggest a song & feedback',
      intro: 'Missing a favourite bhajan or keerthanam? Tell us, or share what would make BhaktiSwaram better.',
      blocks: [
        {
          heading: 'How suggestions are added',
          list: [
            'Paste the YouTube link if you have one. We can only add videos from the official channel of a label, artist or temple, and only when the owner allows embedding.',
            'We check the title, singer, deity and language before a song goes live.',
            'Not every suggestion can be added, but every one is read.',
          ],
        },
      ],
    },
    ml: {
      title: 'പാട്ട് നിർദ്ദേശിക്കാം, അഭിപ്രായം അറിയിക്കാം',
      intro: 'പ്രിയപ്പെട്ട ഭജനയോ കീർത്തനമോ ഇവിടെ ഇല്ലേ? അറിയിക്കൂ; ഭക്തിസ്വരം മെച്ചപ്പെടുത്താനുള്ള നിർദ്ദേശങ്ങളും പറയൂ.',
      blocks: [
        {
          heading: 'നിർദ്ദേശങ്ങൾ ചേർക്കുന്ന വിധം',
          list: [
            'യൂട്യൂബ് ലിങ്ക് ഉണ്ടെങ്കിൽ ചേർക്കുക. ലേബൽ, കലാകാരൻ, ക്ഷേത്രം എന്നിവരുടെ ഔദ്യോഗിക ചാനലിലെ, എംബെഡ് ചെയ്യാൻ ഉടമ അനുവദിക്കുന്ന വീഡിയോകൾ മാത്രമേ ചേർക്കാനാകൂ.',
            'തലക്കെട്ട്, ഗായകൻ, ദേവത, ഭാഷ എന്നിവ പരിശോധിച്ച ശേഷമാണ് പാട്ട് ചേർക്കുന്നത്.',
            'എല്ലാ നിർദ്ദേശങ്ങളും ചേർക്കാൻ കഴിഞ്ഞെന്നു വരില്ല, എങ്കിലും ഓരോന്നും വായിക്കും.',
          ],
        },
      ],
    },
  },

  'privacy-policy': {
    slug: 'privacy-policy',
    path: '/privacy-policy',
    updated: UPDATED,
    seoTitle: 'Privacy Policy – BhaktiSwaram',
    seoDescription: 'What BhaktiSwaram stores, what YouTube’s embedded player may collect, how anonymous play counts work and how messages sent through the site are handled.',
    en: {
      title: 'Privacy policy',
      intro: 'BhaktiSwaram has no accounts and no advertising trackers of its own. This page explains exactly what is stored and by whom.',
      blocks: [
        {
          heading: 'Stored in your own browser',
          paragraphs: ['These stay on your device (browser local storage) and are never sent to us. Clearing your browser data removes them.'],
          list: [
            'Your favourites, your playlists and the songs you played recently.',
            'Player settings such as volume and the last song, and your choice of English or Malayalam.',
            'A short note of which songs this device has already counted as played (see play counts below).',
          ],
        },
        {
          heading: 'Play counts',
          paragraphs: [
            'When a song has played for about ten seconds, the site sends only that song’s id to our counter so it can show how many times songs were played. No name, account, device id or location is sent with it, and each device counts a song at most once every 30 minutes.',
          ],
        },
        {
          heading: 'YouTube player',
          paragraphs: [
            'Songs play through YouTube’s embedded player, loaded from YouTube’s privacy-enhanced domain (youtube-nocookie.com). When a video plays, YouTube (Google) may collect information under its own privacy policy, and YouTube may show ads chosen by the video owner. BhaktiSwaram does not control or receive that data.',
          ],
        },
        {
          heading: 'Messages you send',
          paragraphs: [
            'If you use the contact or suggestion form, we receive what you type: the message, and a name, email address and link only if you fill them in. We use it to reply and to act on your request, and do not sell or share it. Messages are stored by the hosting provider that runs the site.',
          ],
        },
        {
          heading: 'Hosting',
          paragraphs: [
            'Like any website, the hosting provider (Netlify or Hostinger) receives standard technical request data such as IP address and browser type in order to deliver pages and protect against abuse.',
          ],
        },
        {
          heading: 'Questions',
          paragraphs: ['Use the contact page to ask about this policy or to ask us to delete a message you sent.'],
        },
      ],
    },
    ml: {
      title: 'സ്വകാര്യതാ നയം',
      intro: 'ഭക്തിസ്വരത്തിൽ അക്കൗണ്ടുകളോ സ്വന്തം പരസ്യ ട്രാക്കറുകളോ ഇല്ല. എന്തെല്ലാം ആര് സൂക്ഷിക്കുന്നു എന്ന് ഈ പേജ് വ്യക്തമാക്കുന്നു.',
      blocks: [
        {
          heading: 'നിങ്ങളുടെ ബ്രൗസറിൽ മാത്രം',
          paragraphs: ['ഇവ നിങ്ങളുടെ ഉപകരണത്തിൽ (ബ്രൗസർ ലോക്കൽ സ്റ്റോറേജ്) മാത്രം സൂക്ഷിക്കുന്നു; ഞങ്ങൾക്ക് അയയ്ക്കുന്നില്ല. ബ്രൗസർ ഡാറ്റ മായ്ച്ചാൽ ഇവ നീങ്ങും.'],
          list: [
            'പ്രിയപ്പെട്ടവ, നിങ്ങളുടെ പ്ലേലിസ്റ്റുകൾ, അടുത്തിടെ കേട്ട പാട്ടുകൾ.',
            'ശബ്ദം, അവസാനം കേട്ട പാട്ട് തുടങ്ങിയ പ്ലെയർ ക്രമീകരണങ്ങളും ഇംഗ്ലീഷ്/മലയാളം തിരഞ്ഞെടുപ്പും.',
            'ഈ ഉപകരണത്തിൽ ഏതൊക്കെ പാട്ടുകൾ ഇതിനകം എണ്ണിയെന്ന ചെറിയ കുറിപ്പ് (താഴെ കാണുക).',
          ],
        },
        {
          heading: 'കേട്ടതിന്റെ എണ്ണം',
          paragraphs: [
            'ഒരു പാട്ട് ഏകദേശം പത്ത് സെക്കൻഡ് പ്ലേ ചെയ്താൽ, ആ പാട്ടിന്റെ ഐഡി മാത്രം ഞങ്ങളുടെ കൗണ്ടറിലേക്ക് അയയ്ക്കും. പേര്, അക്കൗണ്ട്, ഉപകരണ ഐഡി, സ്ഥലം എന്നിവ ഒന്നും അയയ്ക്കുന്നില്ല. ഒരേ ഉപകരണത്തിൽ ഒരു പാട്ട് 30 മിനിറ്റിൽ ഒരിക്കൽ മാത്രമേ എണ്ണൂ.',
          ],
        },
        {
          heading: 'യൂട്യൂബ് പ്ലെയർ',
          paragraphs: [
            'യൂട്യൂബിന്റെ സ്വകാര്യത മെച്ചപ്പെടുത്തിയ ഡൊമെയ്‌നിൽ (youtube-nocookie.com) നിന്നുള്ള എംബെഡഡ് പ്ലെയർ വഴിയാണ് പാട്ടുകൾ പ്ലേ ചെയ്യുന്നത്. വീഡിയോ പ്ലേ ചെയ്യുമ്പോൾ യൂട്യൂബ് (ഗൂഗിൾ) അവരുടെ സ്വകാര്യതാ നയപ്രകാരം വിവരങ്ങൾ ശേഖരിച്ചേക്കാം; വീഡിയോ ഉടമ തിരഞ്ഞെടുത്ത പരസ്യങ്ങളും കാണിച്ചേക്കാം. ആ ഡാറ്റ ഭക്തിസ്വരം നിയന്ത്രിക്കുകയോ സ്വീകരിക്കുകയോ ചെയ്യുന്നില്ല.',
          ],
        },
        {
          heading: 'നിങ്ങൾ അയയ്ക്കുന്ന സന്ദേശങ്ങൾ',
          paragraphs: [
            'ബന്ധപ്പെടാനുള്ള / നിർദ്ദേശ ഫോം ഉപയോഗിച്ചാൽ നിങ്ങൾ എഴുതുന്നത് മാത്രം ഞങ്ങൾക്ക് ലഭിക്കും: സന്ദേശം, പൂരിപ്പിച്ചാൽ മാത്രം പേര്, ഇമെയിൽ, ലിങ്ക്. മറുപടി നൽകാനും അപേക്ഷയിൽ നടപടിയെടുക്കാനും മാത്രം ഉപയോഗിക്കും; വിൽക്കുകയോ പങ്കുവയ്ക്കുകയോ ചെയ്യില്ല. സൈറ്റ് പ്രവർത്തിപ്പിക്കുന്ന ഹോസ്റ്റിങ് ദാതാവിന്റെ സംവിധാനത്തിലാണ് സന്ദേശങ്ങൾ സൂക്ഷിക്കുന്നത്.',
          ],
        },
        {
          heading: 'ഹോസ്റ്റിങ്',
          paragraphs: [
            'എല്ലാ വെബ്സൈറ്റുകളെയും പോലെ, പേജുകൾ എത്തിക്കാനും ദുരുപയോഗം തടയാനും ഹോസ്റ്റിങ് ദാതാവിന് (Netlify അല്ലെങ്കിൽ Hostinger) IP വിലാസം, ബ്രൗസർ തരം തുടങ്ങിയ സാധാരണ സാങ്കേതിക വിവരങ്ങൾ ലഭിക്കും.',
          ],
        },
        {
          heading: 'സംശയങ്ങൾ',
          paragraphs: ['ഈ നയത്തെക്കുറിച്ച് ചോദിക്കാനോ നിങ്ങൾ അയച്ച സന്ദേശം നീക്കം ചെയ്യാനോ ബന്ധപ്പെടാനുള്ള പേജ് ഉപയോഗിക്കുക.'],
        },
      ],
    },
  },

  terms: {
    slug: 'terms',
    path: '/terms',
    updated: UPDATED,
    seoTitle: 'Terms and Conditions – BhaktiSwaram',
    seoDescription: 'The terms for using BhaktiSwaram: personal listening, YouTube’s terms for embedded videos, song information and changes to the service.',
    en: {
      title: 'Terms and conditions',
      intro: 'By using BhaktiSwaram you agree to these terms. They are written to be short and plain.',
      blocks: [
        {
          heading: 'Using the site',
          list: [
            'BhaktiSwaram is free for personal, non-commercial listening.',
            'Do not try to download, copy or redistribute recordings through the site, or interfere with how it works (for example by automated requests that inflate play counts).',
          ],
        },
        {
          heading: 'YouTube videos',
          paragraphs: [
            'Songs are YouTube videos shown in YouTube’s embedded player. When you play them you also use YouTube and agree to YouTube’s Terms of Service. The recordings belong to their owners, not to BhaktiSwaram. A video may stop playing if its owner removes it or turns off embedding.',
          ],
        },
        {
          heading: 'Song information',
          paragraphs: [
            'We try to show the correct title, singer, deity and language for each song, but some details come from the original uploads and may be incomplete. Corrections are welcome through the contact page.',
          ],
        },
        {
          heading: 'Your playlists and favourites',
          paragraphs: [
            'They are kept only in your browser. We cannot recover them if your browser data is cleared.',
          ],
        },
        {
          heading: 'Availability and changes',
          paragraphs: [
            'The site is provided as it is, without guarantees that it will always be available or error-free. We may change features, songs or these terms; the date below shows the latest update.',
          ],
        },
      ],
    },
    ml: {
      title: 'നിബന്ധനകളും വ്യവസ്ഥകളും',
      intro: 'ഭക്തിസ്വരം ഉപയോഗിക്കുന്നതിലൂടെ ഈ നിബന്ധനകൾ നിങ്ങൾ അംഗീകരിക്കുന്നു. ലളിതമായും ചുരുക്കമായും എഴുതിയവയാണിത്.',
      blocks: [
        {
          heading: 'സൈറ്റ് ഉപയോഗം',
          list: [
            'വ്യക്തിപരമായ, വാണിജ്യേതര ശ്രവണത്തിന് ഭക്തിസ്വരം സൗജന്യമാണ്.',
            'സൈറ്റ് വഴി റെക്കോർഡിങ്ങുകൾ ഡൗൺലോഡ് ചെയ്യാനോ പകർത്താനോ വിതരണം ചെയ്യാനോ, സൈറ്റിന്റെ പ്രവർത്തനത്തിൽ ഇടപെടാനോ (ഉദാ: കേട്ടതിന്റെ എണ്ണം കൂട്ടാൻ ഓട്ടോമേറ്റഡ് അഭ്യർത്ഥനകൾ) ശ്രമിക്കരുത്.',
          ],
        },
        {
          heading: 'യൂട്യൂബ് വീഡിയോകൾ',
          paragraphs: [
            'പാട്ടുകൾ യൂട്യൂബിന്റെ എംബെഡഡ് പ്ലെയറിൽ കാണിക്കുന്ന യൂട്യൂബ് വീഡിയോകളാണ്. പ്ലേ ചെയ്യുമ്പോൾ നിങ്ങൾ യൂട്യൂബും ഉപയോഗിക്കുന്നു; യൂട്യൂബിന്റെ സേവന നിബന്ധനകളും ബാധകമാണ്. റെക്കോർഡിങ്ങുകൾ അവയുടെ ഉടമകളുടേതാണ്, ഭക്തിസ്വരത്തിന്റേതല്ല. ഉടമ വീഡിയോ നീക്കുകയോ എംബെഡിങ് ഓഫാക്കുകയോ ചെയ്താൽ അത് പ്ലേ ആകാതെ വരാം.',
          ],
        },
        {
          heading: 'പാട്ടുകളുടെ വിവരങ്ങൾ',
          paragraphs: [
            'ഓരോ പാട്ടിന്റെയും ശരിയായ തലക്കെട്ട്, ഗായകൻ, ദേവത, ഭാഷ എന്നിവ കാണിക്കാൻ ശ്രമിക്കുന്നു; ചില വിവരങ്ങൾ യഥാർത്ഥ അപ്‌ലോഡുകളിൽ നിന്നുള്ളതായതിനാൽ അപൂർണമാകാം. തിരുത്തലുകൾ ബന്ധപ്പെടാനുള്ള പേജ് വഴി അറിയിക്കാം.',
          ],
        },
        {
          heading: 'നിങ്ങളുടെ പ്ലേലിസ്റ്റുകളും പ്രിയപ്പെട്ടവയും',
          paragraphs: ['ഇവ നിങ്ങളുടെ ബ്രൗസറിൽ മാത്രമാണ്. ബ്രൗസർ ഡാറ്റ മായ്ച്ചാൽ ഞങ്ങൾക്ക് തിരികെ നൽകാനാകില്ല.'],
        },
        {
          heading: 'ലഭ്യതയും മാറ്റങ്ങളും',
          paragraphs: [
            'സൈറ്റ് എപ്പോഴും ലഭ്യമായിരിക്കുമെന്നോ പിഴവില്ലാത്തതായിരിക്കുമെന്നോ ഉറപ്പില്ലാതെ, ഉള്ളതുപോലെ നൽകുന്നു. സവിശേഷതകളും പാട്ടുകളും ഈ നിബന്ധനകളും മാറ്റിയേക്കാം; ഏറ്റവും പുതിയ മാറ്റത്തിന്റെ തീയതി താഴെ കാണാം.',
          ],
        },
      ],
    },
  },

  copyright: {
    slug: 'copyright',
    path: '/copyright',
    updated: UPDATED,
    seoTitle: 'Copyright & Music Attribution Policy – BhaktiSwaram',
    seoDescription: 'How BhaktiSwaram credits artists and channels, which videos it adds, and how rights holders can request removal or a credit change.',
    en: {
      title: 'Copyright & music attribution policy',
      intro: 'Devotional music is the work of singers, composers, lyricists, labels and temples. This is how BhaktiSwaram respects that work.',
      blocks: [
        {
          heading: 'How songs are played',
          list: [
            'BhaktiSwaram does not host audio or video files for its YouTube songs. Each song is played from the original upload through YouTube’s official embedded player, kept visible as YouTube requires.',
            'Views and any advertising revenue from YouTube go to the channel that uploaded the video.',
            'We add only videos from official label, artist or temple channels, and only when the owner allows embedding.',
          ],
        },
        {
          heading: 'Attribution',
          list: [
            'Every song page shows the YouTube channel the video comes from, and the singer and album when they are known.',
            'Deity paintings are public-domain works from Wikimedia Commons; credits are on the About page.',
          ],
        },
        {
          heading: 'Copyright or removal requests',
          paragraphs: ['If you own the rights to a recording and want it removed from BhaktiSwaram, or credited differently, send a copyright request with:'],
          list: [
            'The BhaktiSwaram song page link (or the YouTube link).',
            'Your name and the organisation or channel you represent.',
            'What you would like us to do: remove the song or correct the credit.',
            'An email address where we can reach you.',
          ],
        },
        {
          heading: 'What happens next',
          paragraphs: [
            'We review each request and remove the song or correct the credit once we have confirmed it. Removing a song from BhaktiSwaram does not affect the video on YouTube; to remove the video itself, contact YouTube or the uploading channel.',
          ],
        },
      ],
    },
    ml: {
      title: 'പകർപ്പവകാശ, സംഗീത കടപ്പാട് നയം',
      intro: 'ഗായകർ, സംഗീതസംവിധായകർ, ഗാനരചയിതാക്കൾ, ലേബലുകൾ, ക്ഷേത്രങ്ങൾ എന്നിവരുടെ സൃഷ്ടിയാണ് ഭക്തിഗാനങ്ങൾ. ആ സൃഷ്ടികളെ ഭക്തിസ്വരം മാനിക്കുന്ന വിധം ഇതാണ്.',
      blocks: [
        {
          heading: 'പാട്ടുകൾ പ്ലേ ചെയ്യുന്ന വിധം',
          list: [
            'യൂട്യൂബ് പാട്ടുകളുടെ ഓഡിയോ/വീഡിയോ ഫയലുകൾ ഭക്തിസ്വരം ഹോസ്റ്റ് ചെയ്യുന്നില്ല. ഓരോ പാട്ടും യഥാർത്ഥ അപ്‌ലോഡിൽ നിന്ന് യൂട്യൂബിന്റെ ഔദ്യോഗിക എംബെഡഡ് പ്ലെയർ വഴി, യൂട്യൂബ് ആവശ്യപ്പെടുന്നതുപോലെ ദൃശ്യമായി തന്നെ പ്ലേ ചെയ്യുന്നു.',
            'വ്യൂസും യൂട്യൂബിൽ നിന്നുള്ള പരസ്യവരുമാനവും വീഡിയോ അപ്‌ലോഡ് ചെയ്ത ചാനലിനാണ്.',
            'ഔദ്യോഗിക ലേബൽ, കലാകാരൻ, ക്ഷേത്ര ചാനലുകളിലെ, എംബെഡ് ചെയ്യാൻ ഉടമ അനുവദിക്കുന്ന വീഡിയോകൾ മാത്രമേ ചേർക്കുന്നുള്ളൂ.',
          ],
        },
        {
          heading: 'കടപ്പാട്',
          list: [
            'ഓരോ പാട്ടിന്റെ പേജിലും വീഡിയോയുടെ യൂട്യൂബ് ചാനലും, അറിയാമെങ്കിൽ ഗായകനും ആൽബവും കാണിക്കുന്നു.',
            'ദേവതാ ചിത്രങ്ങൾ വിക്കിമീഡിയ കോമൺസിലെ പൊതുസഞ്ചയ ചിത്രങ്ങളാണ്; കടപ്പാട് “ഞങ്ങളെക്കുറിച്ച്” പേജിൽ.',
          ],
        },
        {
          heading: 'പകർപ്പവകാശ / നീക്കം ചെയ്യൽ അപേക്ഷ',
          paragraphs: ['ഒരു റെക്കോർഡിങ്ങിന്റെ അവകാശം നിങ്ങൾക്കാണെങ്കിൽ, അത് ഭക്തിസ്വരത്തിൽ നിന്ന് നീക്കം ചെയ്യാനോ കടപ്പാട് മാറ്റാനോ ഇവ സഹിതം അപേക്ഷ അയയ്ക്കുക:'],
          list: [
            'ഭക്തിസ്വരത്തിലെ പാട്ടിന്റെ പേജ് ലിങ്ക് (അല്ലെങ്കിൽ യൂട്യൂബ് ലിങ്ക്).',
            'നിങ്ങളുടെ പേരും പ്രതിനിധീകരിക്കുന്ന സ്ഥാപനമോ ചാനലോ.',
            'ആവശ്യം: പാട്ട് നീക്കം ചെയ്യണോ കടപ്പാട് തിരുത്തണോ.',
            'ബന്ധപ്പെടാനുള്ള ഇമെയിൽ വിലാസം.',
          ],
        },
        {
          heading: 'തുടർനടപടി',
          paragraphs: [
            'ഓരോ അപേക്ഷയും പരിശോധിച്ച്, സ്ഥിരീകരിച്ച ശേഷം പാട്ട് നീക്കം ചെയ്യുകയോ കടപ്പാട് തിരുത്തുകയോ ചെയ്യും. ഭക്തിസ്വരത്തിൽ നിന്ന് നീക്കുന്നത് യൂട്യൂബിലെ വീഡിയോയെ ബാധിക്കില്ല; വീഡിയോ തന്നെ നീക്കാൻ യൂട്യൂബിനെയോ അപ്‌ലോഡ് ചെയ്ത ചാനലിനെയോ ബന്ധപ്പെടുക.',
          ],
        },
      ],
    },
  },
};

export const infoPageList = Object.values(infoPages);
