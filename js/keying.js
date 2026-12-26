// Pressing the key here, and playing the other player's key.
import { CFG } from './config.js';
import { Tone } from './audio.js';
import { Tape } from './tape.js';
import { Net } from './net.js';
import { $, state, round, me } from './state.js';
import { renderSend } from './ui.js';

export let myDownAt = null;
let myDownLive = false; // is this press being sent as it happens?

export function canKey() {
  if ($('game').classList.contains('hidden')) return false;
  if (state.mode === 'free') return true;
  return state.phase === 'keying' && state.sender === me() && !round.sending;
}

export function keyDown() {
  if (myDownAt !== null || !canKey()) return;
  Tone.unlock();
  myDownAt = performance.now();
  Tone.start();
  Tape.down('me');
  myDownLive = state.mode === 'free'; // in a challenge, nothing is sent until they tap Send
  if (myDownLive) Net.send({ t: 'down' });
  $('key').classList.add('pressed');
}

export function keyUp() {
  if (myDownAt === null) return;
  const dur = Math.round(performance.now() - myDownAt);
  myDownAt = null;
  Tone.stop();
  Tape.up('me', dur);
  if (myDownLive) Net.send({ t: 'up', dur });
  $('key').classList.remove('pressed');
  renderSend();
}

// Incoming key from the other player
export let remoteDownAt = null, safetyTimer = null;
export function remoteDown() {
  if (remoteDownAt !== null || state.mode !== 'free') return;
  remoteDownAt = performance.now();
  Tone.start();
  Tape.down('them');
  clearTimeout(safetyTimer);
  safetyTimer = setTimeout(() => remoteUp(performance.now() - remoteDownAt), CFG.SAFETY_MS);
}
export function remoteUp(dur) {
  if (remoteDownAt === null) return;
  clearTimeout(safetyTimer);
  remoteDownAt = null;
  Tone.stop();
  Tape.up('them', dur); // classified by the SENDER's measured duration, immune to jitter
}

export const remoteHeldFor = () => (remoteDownAt === null ? 0 : performance.now() - remoteDownAt);
