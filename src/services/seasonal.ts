import type { DeitySlug } from '../types/catalog';

export interface Season {
  key: string;
  title: string;
  native: string;
  description: string;
  descriptionMl: string;
  playlistSlug: string;
  deity: DeitySlug;
}

/** Festival / seasonal spotlight based on the (approximate) Kerala calendar. */
export function currentSeason(date = new Date()): Season {
  const md = (date.getMonth() + 1) * 100 + date.getDate();
  if (md >= 1115 || md <= 120)
    return { key: 'mandala', title: 'Mandala–Makaravilakku Season', native: 'മണ്ഡലകാലം', description: 'Swamiye Saranam Ayyappa. Songs for the 41-day vratham and the Sabarimala pilgrimage.', descriptionMl: 'സ്വാമിയേ ശരണമയ്യപ്പ. 41 ദിവസത്തെ വ്രതത്തിനും ശബരിമല തീർത്ഥാടനത്തിനുമുള്ള ഗാനങ്ങൾ.', playlistSlug: 'mandala-kalam-special', deity: 'ayyappa' };
  if (md >= 201 && md <= 315)
    return { key: 'shivaratri', title: 'Maha Shivaratri', native: 'ശിവരാത്രി', description: 'Om Namah Shivaya. Mantras and songs for the great night of Shiva.', descriptionMl: 'ഓം നമഃ ശിവായ. മഹാശിവരാത്രിക്ക് മന്ത്രങ്ങളും ഗാനങ്ങളും.', playlistSlug: 'shivaratri-special', deity: 'shiva' };
  if (md >= 401 && md <= 430)
    return { key: 'vishu', title: 'Vishu', native: 'വിഷു', description: 'Welcome the new year with Vishukkani and Krishna songs.', descriptionMl: 'വിഷുക്കണിയും കൃഷ്ണഗാനങ്ങളുമായി പുതുവർഷത്തെ വരവേൽക്കാം.', playlistSlug: 'vishu-special', deity: 'krishna' };
  if (md >= 716 && md <= 816)
    return { key: 'karkidakam', title: 'Ramayana Month', native: 'രാമായണ മാസം', description: 'Karkidakam – a month of Ramayana and evening prayers.', descriptionMl: 'കർക്കിടകം – രാമായണത്തിന്റെയും സന്ധ്യാനാമത്തിന്റെയും മാസം.', playlistSlug: 'evening-prayer', deity: 'rama' };
  if (md >= 817 && md <= 920)
    return { key: 'onam', title: 'Onam', native: 'ഓണം', description: 'Thiruvonam songs of Maveli, Vamana and Thrikkakkarappan.', descriptionMl: 'മാവേലിയുടെയും തൃക്കാക്കരയപ്പന്റെയും ഓണപ്പാട്ടുകൾ.', playlistSlug: 'onam-special', deity: 'vishnu' };
  if (md >= 921 && md <= 1031)
    return { key: 'navaratri', title: 'Navaratri', native: 'നവരാത്രി', description: 'Nine nights of devotion to the Divine Mother.', descriptionMl: 'ദേവിക്ക് ഒൻപത് രാവുകളുടെ ഭക്തി.', playlistSlug: 'navaratri-special', deity: 'devi' };
  return { key: 'daily', title: 'Daily Prayer', native: 'നിത്യ പ്രാർത്ഥന', description: 'Begin every day with gentle morning devotion.', descriptionMl: 'ഓരോ ദിവസവും പ്രഭാത ഭക്തിയോടെ തുടങ്ങാം.', playlistSlug: 'morning-devotion', deity: 'ganapathi' };
}
