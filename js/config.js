// Settings that don't change while the app runs.
export const CFG = {
  TONE_HZ: 600,
  DEFAULT_WPM: 12,
  THINK_SECS: [0, 1, 2, 3, 5, 8], // choices for "Time to think"; 0 = real Morse timing
  DEFAULT_THINK: 3,
  PEER_PREFIX: 'morse-telegraph-',
  CODE_CHARS: 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', // no 0/O or 1/I look-alikes
  CODE_LEN: 4,
  SAFETY_MS: 3000,        // receiver cuts a stuck tone after this
  VERSION: 2,             // raise when both players must update to play Challenge together
  SPEED_BONUS: 30,        // most points for a quick guess
  SECS_PER_LETTER: 10,    // the speed bonus lasts this long for each letter in the word
  MISTAKE_POINTS: 20,     // for each letter sent wrongly
  MAX_LETTERS: 40,        // longest message a sender can key
  HEARTBEAT_MS: 2000,
  JOIN_MS: 15000,         // give up joining after this
  DEAD_MS: 7000,          // no traffic for this long = link dead
};
