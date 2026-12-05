/**
 * Text of the information pages (About, Contact, Privacy, Terms, Copyright, Suggest a song)
 * in English and Malayalam. Kept as data so the wording can be edited without touching layout.
 *
 * Rules for this file: describe only what the site really does, never invent contact
 * details, addresses or claims about the organisation.
 */
export type PageSlug = 'about' | 'contact' | 'privacy-policy' | 'terms' | 'copyright' | 'copyright-report' | 'artwork-credits' | 'suggest-a-song';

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

const UPDATED = '2026-12-05';
const ML_NOTE = 'ഇത് ചുരുക്കമാണ്. പൂർണ്ണവും നിയമപരമായി ബാധകവുമായ രൂപം ഇംഗ്ലീഷിലുള്ളതാണ് (ഭാഷ മാറ്റി കാണാം).';

export const infoPages: Record<PageSlug, InfoPageContent> = {
  about: {
    slug: 'about',
    path: '/about',
    updated: UPDATED,
    seoTitle: 'About BhaktiSwaram – an independent devotional music guide',
    seoDescription: 'BhaktiSwaram is an independent website that helps devotees find Malayalam and Indian devotional songs by deity, festival and language, and links to where each recording was published.',
    en: {
      title: 'About BhaktiSwaram',
      intro: 'ഭക്തിസ്വരം – the voice of devotion. An independent guide to Malayalam and Indian devotional music.',
      blocks: [
        {
          heading: 'Who we are',
          paragraphs: [
            'BhaktiSwaram is an independent website. It is not run by, affiliated with, sponsored by or endorsed by any temple, devaswom board, record label, music publisher, singer, composer or YouTube/Google. Names of temples, deities, singers, labels and channels appear on the site only to describe and credit songs.',
            'BhaktiSwaram does not own the songs, lyrics, compositions or recordings listed here. They belong to their composers, lyricists, performers, producers and record labels.',
          ],
        },
        {
          heading: 'What the site does',
          list: [
            'Organises devotional songs by deity, festival, time of day and language, with Malayalam first, and lets you search in English or Malayalam script.',
            'Shows each song’s title, singer (when known) and the YouTube channel that published it, with a link to that original upload.',
            'Plays a song inside BhaktiSwaram only when we hold documented permission for it. Today no song has that permission yet, so songs open on YouTube instead. When permission is in place, the YouTube player loads only after you choose to load it.',
            'Lets you keep favourites and playlists in your own browser, without an account.',
          ],
        },
        {
          heading: 'Our rights commitment',
          list: [
            'We never download, copy, re-upload, store or modify recordings, and never extract audio from YouTube.',
            'A video being on YouTube, embeddable, or published by an “official” or verified channel does not tell us who owns it, so we do not treat it as permission.',
            'Every song has a record in our music source database with a status: VERIFIED (permission documented), NEEDS REVIEW (listed with a link only) or REMOVE (taken off the site).',
            'Rights holders can ask us to remove or correct anything through the copyright complaint form; credible complaints lead to the content being disabled while we investigate.',
          ],
        },
        {
          heading: 'Artwork',
          paragraphs: ['Our deity illustrations, logo and page artwork are original to BhaktiSwaram. A few traditional paintings are public-domain works from Wikimedia Commons. Every image is listed on the artwork credits page.'],
        },
        {
          heading: 'Advertising and money',
          paragraphs: ['BhaktiSwaram does not currently show advertising or sponsorships and does not earn money from the songs listed. If that ever changes, this page and the privacy policy will be updated first, and no advertising will be sold on pages whose main content is third-party YouTube videos.'],
        },
      ],
    },
    ml: {
      title: 'ഭക്തിസ്വരത്തെക്കുറിച്ച്',
      intro: 'ഭക്തിസ്വരം – മലയാളം, ഭാരതീയ ഭക്തിഗാനങ്ങൾ കണ്ടെത്താനുള്ള ഒരു സ്വതന്ത്ര വഴികാട്ടി.',
      blocks: [
        {
          heading: 'ഞങ്ങൾ ആര്',
          paragraphs: [
            'ഭക്തിസ്വരം ഒരു സ്വതന്ത്ര വെബ്സൈറ്റാണ്. ഏതെങ്കിലും ക്ഷേത്രം, ദേവസ്വം ബോർഡ്, റെക്കോർഡ് ലേബൽ, ഗായകർ, സംഗീതസംവിധായകർ, യൂട്യൂബ്/ഗൂഗിൾ എന്നിവരുമായി ബന്ധമോ അവരുടെ അംഗീകാരമോ ഇല്ല. ഇവിടെയുള്ള പാട്ടുകൾ, വരികൾ, റെക്കോർഡിങ്ങുകൾ എന്നിവ അവയുടെ ഉടമകളുടേതാണ്.',
          ],
        },
        {
          heading: 'സൈറ്റ് ചെയ്യുന്നത്',
          list: [
            'ദേവത, ഉത്സവം, സമയം, ഭാഷ എന്നിവ അനുസരിച്ച് പാട്ടുകൾ ക്രമീകരിക്കുന്നു; ഓരോ പാട്ടിനും പ്രസിദ്ധീകരിച്ച യൂട്യൂബ് ചാനലിന്റെ പേരും യഥാർത്ഥ അപ്‌ലോഡിലേക്കുള്ള ലിങ്കും നൽകുന്നു.',
            'രേഖാമൂലമുള്ള അനുമതിയുള്ള പാട്ടുകൾ മാത്രമേ ഭക്തിസ്വരത്തിൽ പ്ലേ ചെയ്യൂ. ഇപ്പോൾ അത്തരം അനുമതി ഒരു പാട്ടിനും ലഭിച്ചിട്ടില്ല; അതിനാൽ പാട്ടുകൾ യൂട്യൂബിൽ തുറക്കും.',
            'റെക്കോർഡിങ്ങുകൾ ഡൗൺലോഡ് ചെയ്യുകയോ പകർത്തുകയോ മാറ്റം വരുത്തുകയോ ചെയ്യുന്നില്ല.',
            'ഇപ്പോൾ പരസ്യങ്ങളോ സ്പോൺസർഷിപ്പോ ഇല്ല.',
          ],
        },
        { heading: 'ശ്രദ്ധിക്കുക', paragraphs: [ML_NOTE] },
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
            'For a link that no longer works: the song page link. We will check the source.',
            'Copyright complaints have their own form (Copyright complaint, in the footer), so they reach the right queue and get a reference number.',
            'To see, correct or delete personal data you sent us, choose “Delete or correct my data” and give the email address you used.',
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
            'ലിങ്ക് പ്രവർത്തിക്കുന്നില്ലെങ്കിൽ: പാട്ടിന്റെ പേജ് ലിങ്ക്. ഞങ്ങൾ ഉറവിടം പരിശോധിക്കും.',
            'പകർപ്പവകാശ പരാതികൾക്ക് പ്രത്യേക ഫോം ഉണ്ട് (ഫൂട്ടറിൽ “പകർപ്പവകാശ പരാതി”).',
            'നിങ്ങൾ അയച്ച വ്യക്തിഗത വിവരങ്ങൾ കാണാനോ തിരുത്താനോ നീക്കാനോ “എന്റെ വിവരങ്ങൾ നീക്കുക / തിരുത്തുക” തിരഞ്ഞെടുക്കുക.',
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
            'Paste the YouTube link if you have one. A song is listed only after a rights check, and it plays on BhaktiSwaram only when we have documented permission from the rights holder.',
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
            'യൂട്യൂബ് ലിങ്ക് ഉണ്ടെങ്കിൽ ചേർക്കുക. അവകാശ പരിശോധനയ്ക്കു ശേഷമേ പാട്ട് ചേർക്കൂ; അവകാശ ഉടമയുടെ രേഖാമൂലമുള്ള അനുമതിയുണ്ടെങ്കിൽ മാത്രമേ ഭക്തിസ്വരത്തിൽ പ്ലേ ചെയ്യൂ.',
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
    seoDescription: 'Exactly what BhaktiSwaram stores, for how long and why: browser storage, anonymous play counts, messages, copyright complaints, YouTube click-to-load and hosting, with your rights under India’s DPDP Act.',
    en: {
      title: 'Privacy policy',
      intro: 'BhaktiSwaram has no accounts, no analytics, no advertising trackers and sets no cookies of its own. This page lists everything that is stored, by whom and for how long.',
      blocks: [
        {
          heading: 'Who is responsible',
          paragraphs: ['The operator of BhaktiSwaram (see the contact box at the end of this page) decides how the personal data described here is used, and is the “Data Fiduciary” under India’s Digital Personal Data Protection Act, 2023.'],
        },
        {
          heading: '1. Stored only in your own browser',
          paragraphs: ['These items stay on your device (browser local storage) and are never sent to us. You can remove them at any time with the button at the end of this page or by clearing this site’s data in your browser.'],
          list: [
            'Your favourites, your own playlists, recently played songs and recent searches.',
            'Player settings (volume, repeat, the last queue) and your choice of English or Malayalam.',
            'A short list of songs this device has already counted as played in the last 30 minutes, so a song is not counted twice.',
            'Your answer to “Load the YouTube player?”, only if you tick “Remember my choice”.',
          ],
        },
        {
          heading: '2. Anonymous play counts',
          paragraphs: ['Play counts exist only for songs that play inside BhaktiSwaram with documented permission (none at present). After about ten seconds of playback the site sends only that song’s id. No name, account, device id, IP address or location is stored with it; we keep only a running total per song.'],
        },
        {
          heading: '3. YouTube (click-to-load)',
          list: [
            'Nothing is loaded from YouTube or Google while you browse BhaktiSwaram: no player, no thumbnails, no scripts.',
            'Most songs open on youtube.com when you choose “Open on YouTube”. From then on you are on YouTube’s website and Google’s privacy policy applies.',
            'For a song that plays here, we first ask whether to load YouTube’s embedded player. Only if you agree does your browser connect to YouTube (youtube-nocookie.com and youtube.com). YouTube may then set cookies, record that you watched the video and show ads chosen by the video’s owner, under Google’s privacy policy (policies.google.com/privacy). BhaktiSwaram does not receive that data.',
            'You can withdraw a remembered choice at any time with the button at the end of this page.',
          ],
        },
        {
          heading: '4. Messages you send us',
          list: [
            'Contact, suggestion and data-request forms: we receive what you type – the message, and a name, email address and link only if you fill them in – plus the page you wrote from and your language setting. We do not record your IP address with the message.',
            'Purpose: to read and answer your message and act on your request. Legal basis: your consent, given by sending the form; you can withdraw it by asking us to delete the message.',
            'Retention: messages are deleted automatically 12 months after we receive them, or sooner if you ask.',
            'The forms are meant for adults. If you are under 18, please ask a parent or guardian to contact us for you.',
          ],
        },
        {
          heading: '5. Copyright complaints and counter-notices',
          list: [
            'We collect the details asked for on the complaint form: name, organisation, email, the content concerned, the work claimed and your explanation and statements.',
            'Purpose: to investigate the complaint, take action and keep a record of what we did, which the law may require us to show.',
            'They are kept privately and never published. We do not give your email address to anyone else unless you agree or the law requires it; when we need a response from the other side we share only the complaint itself and the name of the rights holder or organisation.',
            'Retention: three years after the complaint is closed, then deleted automatically.',
          ],
        },
        {
          heading: '6. Hosting and other services',
          list: [
            'The site is hosted by Netlify, Inc. (USA) and also served from Hostinger. Like every web host, they receive technical request data (IP address, browser type, time and page) in order to deliver pages and protect against abuse, and keep it in their logs under their own privacy policies. Their servers may be outside India.',
            'Messages, complaints and play totals are stored in the host’s private storage (Netlify Blobs, or a folder outside the public website on Hostinger). Administrative access is protected by a secret key and every administrative action is logged.',
            'Fonts and images are served from BhaktiSwaram itself. We use no Google Fonts, analytics, advertising or social-media trackers.',
          ],
        },
        {
          heading: '7. Your rights',
          paragraphs: ['Under the DPDP Act you can ask for a summary of the personal data we hold about you, have it corrected or completed, have it erased, withdraw consent, and nominate someone to exercise these rights for you. Use the contact form with the option “Delete or correct my data” and give the email address you used when you wrote to us. We will reply within 30 days. If you are not satisfied with our answer you may complain to the Data Protection Board of India.'],
        },
        {
          heading: '8. Security and breaches',
          paragraphs: ['We collect as little as possible, keep it in private storage and delete it on schedule. If a personal data breach ever affects you, we will inform you and the Data Protection Board as the law requires.'],
        },
        {
          heading: '9. Changes',
          paragraphs: ['If what the site collects changes, we will update this page before the change goes live. The date below shows the latest version.'],
        },
      ],
    },
    ml: {
      title: 'സ്വകാര്യതാ നയം',
      intro: 'ഭക്തിസ്വരത്തിൽ അക്കൗണ്ടുകളോ അനലിറ്റിക്സോ പരസ്യ ട്രാക്കറുകളോ സ്വന്തം കുക്കികളോ ഇല്ല.',
      blocks: [
        {
          heading: 'ചുരുക്കത്തിൽ',
          list: [
            'പ്രിയപ്പെട്ടവ, പ്ലേലിസ്റ്റുകൾ, ക്രമീകരണങ്ങൾ എന്നിവ നിങ്ങളുടെ ബ്രൗസറിൽ മാത്രം; ഞങ്ങൾക്ക് അയയ്ക്കുന്നില്ല.',
            'നിങ്ങൾ തിരഞ്ഞെടുക്കുന്നതുവരെ യൂട്യൂബിൽ നിന്ന് ഒന്നും ലോഡ് ചെയ്യുന്നില്ല. പ്ലെയർ ലോഡ് ചെയ്താൽ യൂട്യൂബ് (ഗൂഗിൾ) അവരുടെ നയപ്രകാരം വിവരങ്ങൾ ശേഖരിച്ചേക്കാം.',
            'ഫോം വഴി അയയ്ക്കുന്ന സന്ദേശങ്ങൾ 12 മാസത്തിനു ശേഷം സ്വയം നീക്കം ചെയ്യും. പകർപ്പവകാശ പരാതികൾ കേസ് അവസാനിച്ച് 3 വർഷം സൂക്ഷിക്കും; ഒരിക്കലും പ്രസിദ്ധീകരിക്കില്ല.',
            'കേട്ടതിന്റെ എണ്ണം പാട്ടിന്റെ ഐഡി മാത്രം; IP വിലാസമോ ഉപകരണ ഐഡിയോ സൂക്ഷിക്കുന്നില്ല.',
            'DPDP നിയമപ്രകാരം നിങ്ങളുടെ വിവരങ്ങൾ കാണാനും തിരുത്താനും നീക്കാനും “എന്റെ വിവരങ്ങൾ നീക്കുക / തിരുത്തുക” എന്ന ഫോം ഉപയോഗിക്കുക; 30 ദിവസത്തിനകം മറുപടി.',
          ],
        },
        { heading: 'ശ്രദ്ധിക്കുക', paragraphs: [ML_NOTE] },
      ],
    },
  },

  terms: {
    slug: 'terms',
    path: '/terms',
    updated: UPDATED,
    seoTitle: 'Terms and Conditions – BhaktiSwaram',
    seoDescription: 'The terms for using BhaktiSwaram, an independent devotional music guide: personal use, third-party music and YouTube, our own content, complaints and limits of responsibility.',
    en: {
      title: 'Terms and conditions',
      intro: 'By using BhaktiSwaram you agree to these terms. They are written to be short and plain.',
      blocks: [
        {
          heading: '1. About the service',
          paragraphs: ['BhaktiSwaram is an independent website that helps people find devotional songs and links to where those songs were published. It is not affiliated with or endorsed by any temple, record label, singer, publisher or YouTube/Google.'],
        },
        {
          heading: '2. Third-party music',
          list: [
            'Songs, lyrics, compositions and recordings belong to their owners. Listing a song, naming a channel or linking to a video is not a claim that BhaktiSwaram owns it or has a licence for it, and is not a statement that the uploader owns it.',
            'Links to YouTube take you to a website we do not control. When you watch there, or load YouTube’s player on our site, YouTube’s Terms of Service and Google’s privacy policy apply.',
            'Songs play inside BhaktiSwaram only when we hold documented permission. A song or link may disappear at any time, for example after a rights review or a complaint.',
          ],
        },
        {
          heading: '3. Acceptable use',
          list: [
            'Use BhaktiSwaram for personal, non-commercial purposes.',
            'Do not try to download, copy, record or redistribute recordings through the site, or to get around any restriction a rights holder or YouTube has set.',
            'Do not interfere with the site, scrape it at scale, or send automated requests (for example to inflate play counts).',
            'Do not send false or abusive complaints or messages. A copyright complaint is a formal statement; knowingly false claims can have legal consequences.',
          ],
        },
        {
          heading: '4. Our own content',
          paragraphs: ['The BhaktiSwaram name and logo, the site design, our original illustrations and the text we write belong to the operator of BhaktiSwaram. Public-domain paintings are credited on the artwork credits page. You may share links to any page freely.'],
        },
        {
          heading: '5. Your playlists and favourites',
          paragraphs: ['They are kept only in your browser. We cannot see or recover them if your browser data is cleared.'],
        },
        {
          heading: '6. Complaints',
          paragraphs: ['Copyright complaints and counter-notices are handled as described in our Copyright and Attribution Policy. Privacy requests are handled as described in our Privacy Policy. Anything else: use the contact form.'],
        },
        {
          heading: '7. No guarantees',
          paragraphs: ['The site is provided as it is. We try to keep song details accurate and links working but cannot promise that they always will be, or that the site will always be available. To the extent the law allows, the operator is not liable for losses arising from use of the site or of third-party websites it links to.'],
        },
        {
          heading: '8. Law and changes',
          paragraphs: ['These terms are governed by the laws of India. We may update them; the date below shows the latest version, and continued use after a change means you accept it.'],
        },
      ],
    },
    ml: {
      title: 'നിബന്ധനകളും വ്യവസ്ഥകളും',
      intro: 'ഭക്തിസ്വരം ഉപയോഗിക്കുന്നതിലൂടെ ഈ നിബന്ധനകൾ നിങ്ങൾ അംഗീകരിക്കുന്നു.',
      blocks: [
        {
          heading: 'ചുരുക്കത്തിൽ',
          list: [
            'ഭക്തിസ്വരം ഒരു സ്വതന്ത്ര വെബ്സൈറ്റാണ്; ക്ഷേത്രങ്ങൾ, ലേബലുകൾ, ഗായകർ, യൂട്യൂബ് എന്നിവരുമായി ബന്ധമില്ല.',
            'പാട്ടുകളും റെക്കോർഡിങ്ങുകളും അവയുടെ ഉടമകളുടേതാണ്. ലിങ്ക് നൽകുന്നത് ഉടമസ്ഥതയുടെയോ ലൈസൻസിന്റെയോ അവകാശവാദമല്ല.',
            'വ്യക്തിപരമായ, വാണിജ്യേതര ഉപയോഗത്തിന് മാത്രം. റെക്കോർഡിങ്ങുകൾ ഡൗൺലോഡ് ചെയ്യാനോ പകർത്താനോ ശ്രമിക്കരുത്.',
            'വ്യാജ പരാതികൾ നിയമനടപടിക്ക് ഇടയാക്കാം.',
            'ഇന്ത്യൻ നിയമങ്ങൾ ബാധകം.',
          ],
        },
        { heading: 'ശ്രദ്ധിക്കുക', paragraphs: [ML_NOTE] },
      ],
    },
  },

  copyright: {
    slug: 'copyright',
    path: '/copyright',
    updated: UPDATED,
    seoTitle: 'Copyright & Attribution Policy – BhaktiSwaram',
    seoDescription: 'Who owns the music on BhaktiSwaram, how we decide whether a song may play, why embedding is not ownership, and how to file a copyright complaint or counter-notice.',
    en: {
      title: 'Copyright & attribution policy',
      intro: 'Devotional music is the work of composers, lyricists, singers, musicians, producers and labels. This policy explains how BhaktiSwaram respects their rights and how to tell us when something is wrong.',
      blocks: [
        {
          heading: '1. Who owns the music',
          paragraphs: ['BhaktiSwaram does not own the songs, lyrics, compositions or recordings listed on the site. A single song can involve several rights holders: the composer and lyricist (or their publisher), the performers, and the producer or label that owns the sound recording. Names shown on a song page are credits, not statements of who owns which right.'],
        },
        {
          heading: '2. Embedding is not ownership',
          list: [
            'A video being on YouTube, YouTube allowing it to be embedded, or the channel being “official” or carrying a verified badge does not tell us who owns the copyright, and is not a licence for BhaktiSwaram.',
            'We show the YouTube channel that published each video because that is where the link goes. It is not a statement that the channel owns the recording.',
          ],
        },
        {
          heading: '3. How we decide what appears',
          paragraphs: ['Every song has a record in our music source database with one of three statuses:'],
          list: [
            'VERIFIED – the rights holder’s permission (or another licence) is documented and on file. Only these songs may play inside BhaktiSwaram, and the YouTube player loads only after the visitor chooses to load it.',
            'NEEDS REVIEW – the recording is published on YouTube by a channel that may hold the rights, but we have no documentation. We list the title, singer and channel with a link to the original upload; we do not play it here.',
            'REMOVE – the source is unauthorised, unclear, gone or disputed. It is taken off the site.',
            'At present no song is VERIFIED, so every song opens on YouTube. We are asking rights holders for permission, and nothing is marked VERIFIED without written evidence.',
          ],
        },
        {
          heading: '4. What we never do',
          list: [
            'Download, store, re-upload or modify third-party audio or video, or extract audio from YouTube.',
            'Hide or shrink the YouTube player, its branding or its controls, play YouTube videos in the background or behind other content, or autoplay before you interact.',
            'Use album covers, singer photographs, label logos or YouTube thumbnails as artwork without permission.',
            'Claim affiliation with any temple, label, singer or organisation, or sell advertising based on third-party videos.',
          ],
        },
        {
          heading: '5. Making a copyright complaint',
          paragraphs: ['If you own, or are authorised to act for the owner of, a work shown on BhaktiSwaram, use the copyright complaint form. Please include:'],
          list: [
            'Your name, the organisation you represent (if any) and an email address where we can reach you.',
            'The BhaktiSwaram page (or pages) concerned.',
            'The original work you own, in enough detail to identify it, and how you hold the rights.',
            'Why the use is not authorised, and what you would like us to do.',
            'A statement that you believe in good faith the use is not authorised, and confirmation that the information is accurate and that you are the owner or authorised to act for them.',
          ],
        },
        {
          heading: '6. What happens next',
          list: [
            'You receive a reference number straight away. We record the complaint and every action we take in a private log.',
            'If the complaint is complete and credible, we disable access to the content promptly while we investigate – our target is within 36 hours. The song page then shows that access is disabled pending a copyright review.',
            'We may ask you for more information or evidence of ownership.',
            'Outcome: we remove the content permanently, correct the credit, or – if the complaint is not substantiated – restore it. We tell you the result by email.',
            'Where the law provides a procedure (for example Rule 75 of the Copyright Rules, 2013, under which a complainant who wants access kept restricted is expected to obtain a court order within 21 days), we follow it; but we may choose to keep content removed even without a court order.',
            'Removing a song from BhaktiSwaram does not remove the video from YouTube. To have a video taken down from YouTube, use YouTube’s own copyright process.',
          ],
        },
        {
          heading: '7. Counter-notices',
          list: [
            'If content was disabled because of a complaint and you own it or are authorised to have it shown, use the same form and tick “This is a counter-notice”.',
            'Explain why the complaint is mistaken and include evidence of your rights or licence, with the same good-faith statement and confirmation of authority.',
            'We review both sides. We may share the counter-notice with the complainant (without your contact details unless you agree) and give them a reasonable time, normally 21 days, to respond or show that legal action has been started.',
            'If the evidence shows the use is authorised and the complainant does not substantiate the claim, we may restore the content. Our decision does not prevent either side from going to court.',
          ],
        },
        {
          heading: '8. Corrections and credits',
          paragraphs: ['If a credit is wrong or missing – a singer, composer, lyricist or label – tell us through the contact form and we will correct it.'],
        },
      ],
    },
    ml: {
      title: 'പകർപ്പവകാശ, കടപ്പാട് നയം',
      intro: 'സംഗീതസംവിധായകർ, ഗാനരചയിതാക്കൾ, ഗായകർ, നിർമ്മാതാക്കൾ, ലേബലുകൾ എന്നിവരുടെ സൃഷ്ടിയാണ് ഭക്തിഗാനങ്ങൾ.',
      blocks: [
        {
          heading: 'ചുരുക്കത്തിൽ',
          list: [
            'ഇവിടെയുള്ള പാട്ടുകളും റെക്കോർഡിങ്ങുകളും ഭക്തിസ്വരത്തിന്റേതല്ല.',
            'യൂട്യൂബിൽ ഉണ്ടെന്നതോ എംബെഡ് ചെയ്യാൻ അനുവദിക്കുന്നതോ “ഔദ്യോഗിക” ചാനൽ ആണെന്നതോ ഉടമസ്ഥതയുടെയോ അനുമതിയുടെയോ തെളിവല്ല.',
            'ഓരോ പാട്ടിനും നില: VERIFIED (അനുമതി രേഖയിൽ – ഇവിടെ പ്ലേ ചെയ്യാം), NEEDS REVIEW (യൂട്യൂബ് ലിങ്ക് മാത്രം), REMOVE (സൈറ്റിൽ നിന്ന് നീക്കി). ഇപ്പോൾ ഒരു പാട്ടും VERIFIED അല്ല.',
            'പരാതി ഫോം വഴി അയച്ചാൽ റഫറൻസ് നമ്പർ ലഭിക്കും. വിശ്വസനീയമായ പരാതിയാണെങ്കിൽ അന്വേഷണം കഴിയുന്നതുവരെ ഉള്ളടക്കം നിർത്തിവയ്ക്കും (ലക്ഷ്യം 36 മണിക്കൂറിനകം).',
            'ഉള്ളടക്കം തെറ്റായി നിർത്തിയെന്ന് കരുതുന്ന അവകാശ ഉടമയ്ക്ക് അതേ ഫോമിലൂടെ എതിർ-അറിയിപ്പ് നൽകാം.',
          ],
        },
        { heading: 'ശ്രദ്ധിക്കുക', paragraphs: [ML_NOTE] },
      ],
    },
  },

  'copyright-report': {
    slug: 'copyright-report',
    path: '/copyright/report',
    seoTitle: 'Report Copyright Content – BhaktiSwaram',
    seoDescription: 'Copyright complaint and counter-notice form for rights holders whose work appears on BhaktiSwaram.',
    en: {
      title: 'Report copyright content',
      intro: 'For rights holders and their authorised representatives. You will receive a reference number when you submit.',
      blocks: [
        {
          heading: 'Before you start',
          list: [
            'Have the BhaktiSwaram page link ready (use “Report a copyright issue” on a song page to fill it in automatically).',
            'Complaints are reviewed by a person. Credible, complete complaints lead to the content being disabled while we investigate.',
            'To have a video removed from YouTube itself, use YouTube’s copyright process; this form covers BhaktiSwaram only.',
          ],
        },
      ],
    },
    ml: {
      title: 'പകർപ്പവകാശ പരാതി',
      intro: 'അവകാശ ഉടമകൾക്കും അവരുടെ അംഗീകൃത പ്രതിനിധികൾക്കും. സമർപ്പിക്കുമ്പോൾ റഫറൻസ് നമ്പർ ലഭിക്കും.',
      blocks: [
        {
          heading: 'തുടങ്ങും മുമ്പ്',
          list: [
            'ഭക്തിസ്വരം പേജിന്റെ ലിങ്ക് തയ്യാറാക്കുക.',
            'പരാതികൾ ഒരാൾ നേരിട്ട് പരിശോധിക്കും.',
            'യൂട്യൂബിൽ നിന്ന് വീഡിയോ നീക്കാൻ യൂട്യൂബിന്റെ സംവിധാനം ഉപയോഗിക്കുക.',
          ],
        },
      ],
    },
  },

  'artwork-credits': {
    slug: 'artwork-credits',
    path: '/artwork-credits',
    updated: UPDATED,
    seoTitle: 'Artwork Credits – BhaktiSwaram',
    seoDescription: 'Creator, source and licence of every image on BhaktiSwaram: original illustrations and public-domain paintings.',
    en: {
      title: 'Artwork credits',
      intro: 'Every image on BhaktiSwaram is either our own original artwork or a public-domain painting. Each one is recorded with its creator, source, licence and any changes we made.',
      blocks: [],
    },
    ml: {
      title: 'ചിത്രങ്ങളുടെ കടപ്പാട്',
      intro: 'ഭക്തിസ്വരത്തിലെ ഓരോ ചിത്രവും ഞങ്ങളുടെ സ്വന്തം സൃഷ്ടിയോ പൊതുസഞ്ചയത്തിലുള്ള ചിത്രമോ ആണ്.',
      blocks: [],
    },
  },
};

export const infoPageList = Object.values(infoPages);
