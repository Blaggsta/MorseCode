// Shared game state. The host is the authority; the guest mirrors it.
import { CFG } from './config.js';
import { Net } from './net.js';

export const state = {
  mode: 'free', wpm: CFG.DEFAULT_WPM, think: CFG.DEFAULT_THINK, diff: 'easy',
  round: 0, roundId: 0, sender: 'host', phase: 'idle',
  scores: { host: 0, guest: 0 }, names: { host: '', guest: '' }, last: null,
  sent: null, // challenge: the codes the sender keyed, once they tap Send
};

// Never sent as part of `state`, so the receiver's device isn't told the word early.
export const round = {
  secretWord: null,  // host only
  myWord: null,      // the word shown to me when I'm the sender
  heardAt: null,     // host only: when the guesser finished hearing the message
  sending: false,    // I've tapped Send and the host hasn't confirmed it yet
};

export const me = () => (Net.isHost ? 'host' : 'guest');
export const other = () => (Net.isHost ? 'guest' : 'host');
export const unitMs = () => 1200 / state.wpm;
export const themName = () => state.names[other()] || 'Them';
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = id => document.getElementById(id);
