// What happens when the line opens, drops, or a message arrives.
import { CFG } from './config.js';
import { Net } from './net.js';
import { Playback } from './playback.js';
import { Tape } from './tape.js';
import { $, state, round, other, themName, esc } from './state.js';
import { keyUp, remoteDown, remoteUp, remoteHeldFor } from './keying.js';
import { broadcast, handleReq, scoreGuess, takeMessage, noteHeard, canChallenge } from './game.js';
import { render, showScreen, showBanner, hideBanner, setStatus, myName, keepAwake, letSleep, lobbyPanel, lobbyError, joinMsg } from './ui.js';

export function onConnected() {
  hideBanner();
  showScreen('game');
  Net.startHeartbeat();
  keepAwake();
  Net.send({ t: 'hello', name: myName(), v: CFG.VERSION });
  round.sending = false; // anything lost when the line dropped can be sent again
  const guessBtn = $('guessBtn');
  if (guessBtn) { guessBtn.disabled = false; guessBtn.textContent = 'Submit'; }
  if (Net.isHost) {
    state.names.host = myName();
    broadcast();
    if (state.mode === 'challenge' && state.phase === 'keying' && state.sender === 'guest') Net.send({ t: 'word', word: round.secretWord });
  }
  render();
}

export function onDisconnected() {
  Playback.stop();
  remoteUp(remoteHeldFor());
  setStatus('off', 'Disconnected');
  if (Net.isHost) showBanner(`${esc(themName())} disconnected. They can rejoin with code <b>${Net.code}</b>.`, false);
  else showBanner('The telegraph line dropped.', true);
}

function endLink() {
  keyUp();
  Playback.reset();
  remoteUp(remoteHeldFor());
  Net.shutdown();
  letSleep();
}

function showLeave(text, canStay) {
  $('leaveText').textContent = text;
  $('stayBtn').classList.toggle('hidden', !canStay);
  if (!$('leaveDlg').open) $('leaveDlg').showModal();
}

/** The Exit button: check first if the other player is still there. */
export function askToLeave() {
  keyUp();
  if (Net.linked()) showLeave(`Leave the game? This ends it for ${themName()} too.`, true);
  else toMenu();
}

/** End any connection and go back to the first screen, ready for a new game. */
export function toMenu() {
  Net.send({ t: 'leave' });
  Net.send({ t: 'bye' }); // versions before the Exit button only know this one
  endLink();
  if ($('leaveDlg').open) $('leaveDlg').close();
  Object.assign(state, {
    mode: 'free', round: 0, roundId: 0, sender: 'host', phase: 'idle',
    scores: { host: 0, guest: 0 }, names: { host: '', guest: '' }, last: null, sent: null,
  });
  Object.assign(round, { secretWord: null, myWord: null, heardAt: null, sending: false });
  Tape.clear();
  hideBanner();
  setStatus('off', 'Not connected');
  $('codeInput').value = '';
  joinMsg('');
  lobbyError('');
  lobbyPanel('lobbyMain');
  showScreen('lobby');
  render();
}

export function onMessage(d) {
  if (!d || typeof d !== 'object') return;
  switch (d.t) {
    case 'ping': break;
    case 'bye': if (Net.conn) Net.lost(Net.conn); break;
    case 'leave':
      endLink();
      hideBanner();
      setStatus('off', 'Game ended');
      showLeave(`${themName()} has left the game.`, false);
      break;
    case 'down': remoteDown(); break;
    case 'up': remoteUp(Number(d.dur) || 0); break;
    case 'hello':
      Net.otherVersion = Number(d.v) || 1;
      state.names[other()] = String(d.name || '').slice(0, 16);
      if (Net.isHost) broadcast(); else render();
      break;
    case 'state':
      if (Net.isHost) break;
      if (d.state.roundId !== state.roundId) { Playback.stop(); keyUp(); Tape.clear(); round.myWord = null; round.sending = false; }
      Object.assign(state, d.state);
      if (state.mode === 'challenge') canChallenge(); // warns if the host has an older version
      render();
      break;
    case 'word':
      if (!Net.isHost) { round.myWord = d.word; render(); }
      break;
    case 'req':
      if (Net.isHost) handleReq(d);
      break;
    case 'sent':
      if (Net.isHost && state.sender === 'guest') takeMessage(d.codes);
      break;
    case 'heard':
      if (Net.isHost && state.sender === 'host') noteHeard(d.roundId);
      break;
    case 'guess':
      if (Net.isHost && state.sender === 'host') scoreGuess(String(d.text || ''));
      break;
  }
}
