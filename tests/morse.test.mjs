import test from 'node:test';
import assert from 'node:assert/strict';
import { MORSE, DECODE, classify, pauses, cleanCodes, decodeAll } from '../js/morse.js';
import { WORDS, pickWord } from '../js/words.js';
import { markGuess, countMistakes } from '../js/scoring.js';

test('every code is unique and decodes back', () => {
  for (const [ch, code] of Object.entries(MORSE)) assert.equal(DECODE[code], ch);
});

test('a press of 2 units or more is a dash', () => {
  assert.equal(classify(199, 100), '.');
  assert.equal(classify(200, 100), '-');
});

test('every challenge word can be keyed and guessed', () => {
  for (const w of Object.values(WORDS).flat()) {
    assert.match(w, /^[A-Z0-9]{1,16}$/);
    for (const ch of w) assert.ok(MORSE[ch]);
  }
});

test('time to think sets the pause, but never below real Morse timing', () => {
  assert.deepEqual(pauses(3, 100), { letter: 3000, word: 7500 });
  assert.deepEqual(pauses(0, 100), { letter: 300, word: 700 });
  assert.deepEqual(pauses(1, 500), { letter: 1500, word: 3500 });
});

test('a second word of the same length is always available', () => {
  for (const [diff, list] of Object.entries(WORDS)) {
    for (const w of list) {
      const next = pickWord(diff, w.length, w);
      assert.ok(next && next !== w && next.length === w.length && list.includes(next), `${diff} ${w}`);
    }
  }
});

test('messages from the other device are cleaned', () => {
  assert.deepEqual(cleanCodes(['-.-.', '<b>', '', null, '.-'], 40), ['-.-.', '.-']);
  assert.deepEqual(cleanCodes('oops', 40), []);
  assert.equal(cleanCodes(Array(99).fill('.'), 40).length, 40);
  assert.equal(decodeAll(['-.-.', '.-', '......']), 'CA?');
});

test('counting mistakes', () => {
  assert.equal(countMistakes('CAT', 'CAT'), 0);
  assert.equal(countMistakes('CAR', 'CAT'), 1);
  assert.equal(countMistakes('AT', 'CAT'), 1);    // missed one
  assert.equal(countMistakes('CAET', 'CAT'), 1);  // extra one
  assert.equal(countMistakes('C?T', 'CAT'), 1);
  assert.equal(countMistakes('EEEEEEEE', 'CAT'), 3); // never more than the word
});

test('scoring', () => {
  const pts = (...a) => { const m = markGuess(...a); return [m.points, m.senderPoints]; };
  const late = 999999;
  assert.deepEqual(pts(' cat ', 'CAT', 'CAT', late), [50, 0]);
  assert.deepEqual(pts('CAT', 'CAT', 'CAT', 0), [80, 0]);
  assert.deepEqual(pts('CAT', 'CAT', 'CAT', 15000), [65, 0]);  // half of 30 seconds gone
  assert.deepEqual(pts('CAR', 'CAT', 'CAT', late), [20, 0]);   // the guesser's own mistake
  assert.deepEqual(pts('CAR', 'CAT', 'CAR', late), [40, -20]); // the sender's mistake
  assert.deepEqual(pts('CAT', 'CAT', 'CAR', late), [70, 0]);   // guessed it anyway
  assert.deepEqual(pts('XXX', 'CAT', 'CAT', 0), [0, 0]);
});

test('spoiling a word never leaves the sender better off', () => {
  for (const word of ['CAT', 'MOON', 'LIGHTHOUSE']) {
    for (const time of [0, 999999]) {
      const lead = m => m.points - m.senderPoints;
      const honest = lead(markGuess(word, word, word, time));
      for (let n = 1; n <= word.length; n++) {
        const bad = '?'.repeat(n) + word.slice(n);
        assert.ok(lead(markGuess(bad.replace(/\?/g, 'X'), word, bad, time)) >= honest, `${word} ${n} ${time}`);
      }
    }
  }
});
