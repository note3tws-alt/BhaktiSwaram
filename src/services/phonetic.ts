/**
 * Malayalam ↔ "Manglish" matching for search.
 *
 * Many songs only have an English (Latin) title, and many listeners type in
 * Malayalam script – or the other way round. We transliterate Malayalam to
 * Latin and reduce both sides to a forgiving phonetic key, so that
 * "ഹരിവരാസനം", "harivarasanam" and "hariwaraasanam" all meet.
 */

const VOWELS: Record<string, string> = {
  'അ': 'a', 'ആ': 'aa', 'ഇ': 'i', 'ഈ': 'ee', 'ഉ': 'u', 'ഊ': 'oo', 'ഋ': 'ru', 'എ': 'e', 'ഏ': 'e',
  'ഐ': 'ai', 'ഒ': 'o', 'ഓ': 'o', 'ഔ': 'au',
};
const SIGNS: Record<string, string> = {
  'ാ': 'aa', 'ി': 'i', 'ീ': 'ee', 'ു': 'u', 'ൂ': 'oo', 'ൃ': 'ru', 'െ': 'e', 'േ': 'e', 'ൈ': 'ai',
  'ൊ': 'o', 'ോ': 'o', 'ൌ': 'au', 'ൗ': 'au',
};
const CONSONANTS: Record<string, string> = {
  'ക': 'k', 'ഖ': 'kh', 'ഗ': 'g', 'ഘ': 'gh', 'ങ': 'ng', 'ച': 'ch', 'ഛ': 'chh', 'ജ': 'j', 'ഝ': 'jh', 'ഞ': 'nj',
  'ട': 't', 'ഠ': 'th', 'ഡ': 'd', 'ഢ': 'dh', 'ണ': 'n', 'ത': 'th', 'ഥ': 'th', 'ദ': 'd', 'ധ': 'dh', 'ന': 'n',
  'പ': 'p', 'ഫ': 'ph', 'ബ': 'b', 'ഭ': 'bh', 'മ': 'm', 'യ': 'y', 'ര': 'r', 'ല': 'l', 'വ': 'v', 'ശ': 'sh',
  'ഷ': 'sh', 'സ': 's', 'ഹ': 'h', 'ള': 'l', 'ഴ': 'zh', 'റ': 'r',
};
const CHILLU: Record<string, string> = { 'ൺ': 'n', 'ൻ': 'n', 'ർ': 'r', 'ൽ': 'l', 'ൾ': 'l', 'ൿ': 'k', 'ം': 'm', 'ഃ': 'h' };
const VIRAMA = '്';

export const hasMalayalam = (s: string) => /[ഀ-ൿ]/.test(s);

/** Rough Malayalam → Latin transliteration (Manglish style). */
export function transliterate(text: string): string {
  let out = '';
  const chars = [...text.normalize('NFC')];
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    const next = chars[i + 1];
    let cons = CONSONANTS[c];
    let nx = next;
    if (c === 'റ' && next === VIRAMA && chars[i + 2] === 'റ') { cons = 'tt'; i += 2; nx = chars[i + 1]; } // റ്റ
    if (cons) {
      out += cons;
      if (nx === VIRAMA) {
        // a word-final virama is pronounced as a short "u" (പാട്ട് → paattu)
        const after = chars[i + 2];
        if (!after || /\s/.test(after)) out += 'u';
        i++;
      } else if (nx && SIGNS[nx]) { out += SIGNS[nx]; i++; }
      else out += 'a';
      continue;
    }
    if (VOWELS[c]) { out += VOWELS[c]; continue; }
    if (CHILLU[c]) { out += CHILLU[c]; continue; }
    if (c === '‌' || c === '‍' || c === VIRAMA) continue;
    out += c;
  }
  return out;
}

/** Forgiving phonetic key for Latin text: long vowels, aspirates and doubled letters collapse. */
export function phoneticKey(text: string): string {
  let s = (hasMalayalam(text) ? transliterate(text) : text).toLowerCase();
  s = s.normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9\s]/g, ' ');
  s = s
    .replace(/zh/g, 'l')
    .replace(/w/g, 'v')
    .replace(/(?<=[kgcjtdpbs])h/g, '')
    .replace(/ee|ii/g, 'i').replace(/oo|uu/g, 'u').replace(/aa/g, 'a')
    .replace(/ou|au/g, 'o')
    .replace(/q/g, 'k').replace(/f/g, 'p').replace(/z/g, 's')
    .replace(/y(?=[aeiou])/g, 'y')
    .replace(/([a-z])\1+/g, '$1')
    // a final "u" or "a" is often written either way in Manglish (പാട്ട് paattu / paatt)
    .replace(/(?<=\w{3})[ua]\b/g, '');
  return s.replace(/\s+/g, ' ').trim();
}
