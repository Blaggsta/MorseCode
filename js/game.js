// Rounds, words and scores. The host decides; the guest asks.
import { CFG } from './config.js';
import { cleanCodes, decodeAll } from './morse.js';
import { WORDS, pickWord } from './words.js';
import { markGuess } from './scoring.js';
import { Net } from './net.js';
import { Tape } from './tape.js';
import { $, state, round } from './state.js';
import { keyUp } from './keying.js';
import { Playback } from './playback.js';
import { render, showBanner } from './ui.js';

let lastWord = null;
let pairDiff = 'easy'; // both rounds of a pair use the same difficulty and word length

export function broadcast() { render(); Net.send({ t: 'state', state }); }

// Either player can ask; the guest's requests go to the host.
export function act(req) {
  if (req.mode === 'challenge' && !canChallenge()) return;
  if (Net.isHost) handleReq(req); else Net.send({ t: 'req', ...req });
}

/** Challenge needs the same rules on both devices. */
export function canChallenge() {
  if (Net.otherVersion === null || Net.otherVersion >= CFG.VERSION) return true;
  showBanner('Both players need the newest version for Challenge. Close the app on both devices and open it again.', false);
  return false;
}

export function handleReq(r) {
  if (r.wpm !== undefined) {
    state.wpm = Math.max(5, Math.min(25, Math.round(Number(r.wpm)) || CFG.DEFAULT_WPM));
    broadcast();
  }
  if (r.think !== undefined && CFG.THINK_SECS.includes(r.think)) {
    state.think = r.think;
    broadcast();
  }
  if (r.diff !== undefined && WORDS[r.diff]) {
    state.diff = r.diff;
    broadcast();
  }
  if (r.mode !== undefined && (r.mode === 'free' || r.mode === 'challenge') && r.mode !== state.mode
      && (r.mode === 'free' || canChallenge())) {
    Playback.stop();
    state.mode = r.mode;
    if (r.mode === 'challenge') {
      state.round = 0;
      state.scores = { host: 0, guest: 0 };
      state.sender = 'host';
      startRound();
    } else {
      state.phase = 'idle';
      state.last = state.sent = null;
      round.sending = false;
      round.secretWord = round.myWord = null;
      state.roundId++;
      Tape.clear();
      broadcast();
    }
  }
  if (r.next && state.mode === 'challenge' && state.phase === 'reveal') {
    state.sender = state.sender === 'host' ? 'guest' : 'host';
    startRound();
  }
}

export function startRound() {
  Playback.stop();
  keyUp();
  state.round++;
  state.roundId++;
  state.phase = 'keying';
  state.last = state.sent = null;
  if (state.round % 2 === 1) {
    pairDiff = state.diff;
    lastWord = pickWord(pairDiff, null, lastWord);
  } else {
    lastWord = pickWord(pairDiff, lastWord.length, lastWord); // fair: the same length for both players
  }
  round.secretWord = lastWord;
  round.heardAt = null;
  round.sending = false;
  Tape.clear();
  round.myWord = state.sender === 'host' ? round.secretWord : null;
  broadcast();
  if (state.sender === 'guest') Net.send({ t: 'word', word: round.secretWord }); // only the sender sees it
}

/** The sender taps Send. */
export function sendMessage() {
  keyUp();
  if (state.phase !== 'keying' || round.sending || !Net.linked()) return;
  Tape.finishLetter('me');
  const codes = Tape.src.me.codes;
  if (!codes.length) return;
  if (Net.isHost) return takeMessage(codes);
  round.sending = true;
  Net.send({ t: 'sent', codes });
  render();
}

/** Host: the message is in, so the guesser can have it. */
export function takeMessage(raw) {
  if (state.mode !== 'challenge' || state.phase !== 'keying') return;
  const codes = cleanCodes(raw, CFG.MAX_LETTERS);
  if (!codes.length) return;
  state.sent = codes;
  state.phase = 'guessing';
  broadcast();
}

/** Host: the guesser has heard it all once, so the clock starts. Hearing it again changes nothing. */
export function noteHeard(roundId) {
  if (state.phase === 'guessing' && roundId === state.roundId && round.heardAt === null) round.heardAt = performance.now();
}

/** Guesser: play the message, and tell the host when it has been heard. */
export async function playMessage() {
  const id = state.roundId;
  const finished = Playback.play(state.sent, id);
  render();
  if (!await finished) return;
  if (Net.isHost) noteHeard(id); else Net.send({ t: 'heard', roundId: id });
  render();
}

export function scoreGuess(raw) {
  if (state.mode !== 'challenge' || state.phase !== 'guessing') return;
  const elapsed = round.heardAt === null ? 0 : performance.now() - round.heardAt;
  const receiver = state.sender === 'host' ? 'guest' : 'host';
  state.last = { ...markGuess(raw, round.secretWord, decodeAll(state.sent), elapsed), receiver };
  state.scores[receiver] += state.last.points;
  state.scores[state.sender] += state.last.senderPoints;
  state.phase = 'reveal';
  broadcast();
}

export function submitGuess() {
  const input = $('guessInput'), btn = $('guessBtn');
  const text = input.value.trim();
  if (!text) return;
  input.blur();
  btn.disabled = true; btn.textContent = 'Sent';
  if (Net.isHost) scoreGuess(text); else Net.send({ t: 'guess', text });
}
