// Marking a guess. No screen code here, so it can be tested.
import { CFG } from './config.js';

/** Fewest letters to change, add or remove to turn what was sent into the word. */
export function countMistakes(sent, word) {
  let row = Array.from({ length: word.length + 1 }, (_, i) => i);
  for (let i = 1; i <= sent.length; i++) {
    const next = [i];
    for (let j = 1; j <= word.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (sent[i - 1] === word[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return Math.min(row[word.length], word.length);
}

/**
 * `sent` is what the sender's keying spelled. `elapsed` is ms since the message finished playing.
 * `points` go to the guesser and `senderPoints` (0 or less) to the sender.
 * Mistakes help the guesser and cost the sender, so spoiling a word on purpose never pays.
 */
export function markGuess(raw, word, sent, elapsed) {
  const guess = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  let correct = 0;
  for (let i = 0; i < word.length; i++) if (guess[i] === word[i]) correct++;
  const perfect = guess === word;
  const time = word.length * CFG.SECS_PER_LETTER * 1000;
  const bonus = correct > 0 && elapsed < time ? Math.ceil(CFG.SPEED_BONUS * (1 - elapsed / time)) : 0;
  const mistakes = countMistakes(sent, word);
  const extra = mistakes * CFG.MISTAKE_POINTS;
  return { word, sent, guess, correct, perfect, bonus, mistakes, extra,
           points: correct * 10 + (perfect ? 20 : 0) + bonus + extra,
           senderPoints: perfect || !mistakes ? 0 : -extra,
           secs: Math.round(elapsed / 100) / 10 };
}
