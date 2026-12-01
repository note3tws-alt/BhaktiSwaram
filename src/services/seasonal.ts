import type { DeitySlug } from '../types/catalog';

export interface Season {
  key: string;
  title: string;
  native: string;
  description: string;
  playlistSlug: string;
  deity: DeitySlug;
}

/** Festival / seasonal spotlight based on the (approximate) Kerala calendar. */
export function currentSeason(date = new Date()): Season {
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const md = m * 100 + d;
  if (md >= 1115 || md <= 120)
    return { key: 'mandala', title: 'Mandala–Makaravilakku Season', native: 'മണ്ഡലകാലം', description: 'Swamiye Saranam Ayyappa. Songs and chants for the Sabarimala pilgrimage season.', playlistSlug: 'sabarimala-special', deity: 'ayyappa' };
  if (md >= 201 && md <= 315)
    return { key: 'shivaratri', title: 'Maha Shivaratri', native: 'ശിവരാത്രി', description: 'Om Namah Shivaya. Mantras and songs for the great night of Shiva.', playlistSlug: 'powerful-mantras', deity: 'shiva' };
  if (md >= 401 && md <= 430)
    return { key: 'vishu', title: 'Vishu', native: 'വിഷു', description: 'Welcome the new year with Vishu Kani and morning devotion.', playlistSlug: 'morning-devotion', deity: 'krishna' };
  if (md >= 716 && md <= 816)
    return { key: 'karkidakam', title: 'Ramayana Month', native: 'രാമായണ മാസം', description: 'Karkidakam – a month of Ramayana and evening prayers.', playlistSlug: 'evening-prayer', deity: 'rama' };
  if (md >= 817 && md <= 920)
    return { key: 'onam', title: 'Onam & Janmashtami', native: 'ഓണം', description: 'Festive devotion for Onam and Sri Krishna Jayanthi.', playlistSlug: 'krishna-devotional-collection', deity: 'krishna' };
  if (md >= 921 && md <= 1031)
    return { key: 'navaratri', title: 'Navaratri', native: 'നവരാത്രി', description: 'Nine nights of devotion to the Divine Mother.', playlistSlug: 'evening-prayer', deity: 'devi' };
  return { key: 'daily', title: 'Daily Prayer', native: 'നിത്യ പ്രാർത്ഥന', description: 'Begin every day with Ganapathi and gentle morning devotion.', playlistSlug: 'morning-devotion', deity: 'ganapathi' };
}
