// The Morse alphabet, and turning codes into something to show.
export const MORSE = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---',
  K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-',
  U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
  0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.', '!': '-.-.--', '/': '-..-.', '(': '-.--.', ')': '-.--.-',
  '&': '.-...', ':': '---...', ';': '-.-.-.', '=': '-...-', '+': '.-.-.', '-': '-....-', '"': '.-..-.', '@': '.--.-.',
};
export const DECODE = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
export const pretty = code => code.replace(/\./g, '·').replace(/-/g, '–');
export const prettyHtml = code => [...code].map(c => c === '.' ? '<span class="dit">·</span>' : '<span class="dah">–</span>').join('');

/** A press shorter than 2 units is a dot; anything longer is a dash. */
export const classify = (dur, unit) => (dur < 2 * unit ? '.' : '-');

/** How long a silence (ms) ends a letter, and a word. `think` is in seconds; 0 means real Morse timing. */
export function pauses(think, unit) {
  const letter = Math.max(think * 1000, 3 * unit);
  return { letter, word: Math.max(think * 2500, 7 * unit) };
}

/** Keep only real dots and dashes from a message that came from the other device. */
export function cleanCodes(codes, max) {
  if (!Array.isArray(codes)) return [];
  return codes.slice(0, max).map(c => String(c).slice(0, 10)).filter(c => /^[.-]+$/.test(c));
}

/** ['-.-.', '.-'] becomes 'CA'. Codes that aren't letters become '?'. */
export const decodeAll = codes => codes.map(c => DECODE[c] || '?').join('');
