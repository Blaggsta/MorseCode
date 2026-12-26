// Playing a Challenge message. Both players hear it; the guesser's tape fills up as it plays.
import { Tone } from './audio.js';
import { Tape } from './tape.js';
import { unitMs } from './state.js';

const wait = ms => new Promise(r => setTimeout(r, ms));

export const Playback = {
  playing: false, playedRound: null, run: 0, sounding: false, showTape: true,

  /** Resolves to true if it played to the end. */
  async play(codes, roundId, showTape = true) {
    this.stop();
    const run = this.run;
    this.playing = true;
    this.playedRound = roundId;
    this.showTape = showTape;
    if (showTape) Tape.clear();
    await wait(500);
    for (const code of codes) {
      for (const sym of code) {
        if (run !== this.run) return false;
        const units = sym === '.' ? 1 : 3;
        this.sounding = true;
        Tone.start();
        if (showTape) Tape.down('them');
        await wait(units * unitMs());
        if (run !== this.run) return false;
        this.quiet(units * unitMs());
        await wait(unitMs());
      }
      if (run !== this.run) return false;
      if (showTape) Tape.finishLetter('them');
      await wait(7 * unitMs()); // a longer gap than real Morse, so each letter stands out
    }
    if (run !== this.run) return false;
    this.playing = false;
    return true;
  },

  quiet(dur) {
    if (!this.sounding) return;
    this.sounding = false;
    Tone.stop();
    if (this.showTape) Tape.up('them', dur);
  },

  /** Stop now. If it was cut short, it plays from the start next time. */
  stop() {
    this.run++;
    this.quiet(0);
    if (this.playing) this.playedRound = null;
    this.playing = false;
  },

  reset() { this.stop(); this.playedRound = null; },
};
