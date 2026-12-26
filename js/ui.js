// Everything drawn on the screen.
import { MORSE, prettyHtml } from './morse.js';
import { Net } from './net.js';
import { Tape } from './tape.js';
import { Tree } from './tree.js';
import { $, state, round, me, other, themName, esc } from './state.js';
import { canKey } from './keying.js';
import { Playback } from './playback.js';
import { act, submitGuess, playMessage } from './game.js';

export function showScreen(name) {
  $('lobby').classList.toggle('hidden', name !== 'lobby');
  $('game').classList.toggle('hidden', name !== 'game');
}
export function lobbyPanel(name) {
  for (const p of ['lobbyMain', 'joinPanel', 'waitPanel']) $(p).classList.toggle('hidden', p !== name);
}
export function lobbyError(msg) { $('lobbyErr').textContent = msg; }
export function joinMsg(msg, neutral) { const el = $('joinMsg'); el.textContent = msg; el.style.color = neutral ? 'var(--muted)' : ''; }

export let statusKind = 'off', statusMsg = 'Not connected';
export function setStatus(kind, msg) { statusKind = kind; statusMsg = msg; renderStatus(); }
export function renderStatus() {
  const led = $('led');
  led.className = 'led ' + statusKind;
  $('statusText').textContent = statusMsg;
}

export function showBanner(html, showBtn = true) {
  $('bannerText').innerHTML = html;
  $('reconnectBtn').classList.toggle('hidden', !showBtn);
  $('banner').classList.remove('hidden');
}
export function hideBanner() { $('banner').classList.add('hidden'); }

export function myName() { return ($('nameInput').value.trim() || (Net.isHost ? 'Host' : 'Guest')).slice(0, 16); }

export function render() {
  if (Net.conn && Net.conn.open) setStatus('on', `Connected to ${themName()}`);
  $('themLegend').textContent = state.names[other()] || 'them';

  // Mode + speed + difficulty
  for (const b of $('modeSeg').querySelectorAll('button')) b.classList.toggle('active', b.dataset.mode === state.mode);
  const challenge = state.mode === 'challenge';
  $('diffSel').classList.toggle('hidden', !challenge);
  $('diffSel').value = state.diff;
  $('thinkSel').value = state.think;
  if (document.activeElement !== $('wpmRange')) $('wpmRange').value = state.wpm;
  $('wpmLabel').textContent = $('wpmRange').value + ' WPM';

  // Scores
  $('scores').classList.toggle('hidden', !challenge);
  if (challenge) {
    $('scoreMe').textContent = `You ${state.scores[me()]}`;
    $('scoreThem').textContent = `${themName()} ${state.scores[other()]}`;
    $('roundLabel').textContent = `Round ${state.round}`;
  }

  // Decode visibility: in a challenge, the receiver can't peek at the decoded letters until the reveal
  const forcedHide = challenge && state.phase !== 'reveal' && state.sender !== me();
  const box = $('showDecode');
  box.disabled = forcedHide;
  Tape.hideThem = forcedHide || (!challenge && !box.checked);
  $('rxTape').classList.toggle('hide-ltr', Tape.hideThem);
  if (Tape.hideThem && Tree.cur && Tree.cur.endsWith('|them')) Tree.show('', 'them');
  Tape.renderText();

  // Key
  const ok = canKey() || $('game').classList.contains('hidden');
  $('key').classList.toggle('disabled', !ok);
  $('keyHint').textContent = ok ? 'Press & hold · or hold the space bar'
    : '';
  // In a challenge, show only what each player needs, so it fits on a phone
  const iSend = state.sender === me();
  $('rxBox').classList.toggle('hidden', challenge && iSend);
  $('txBox').classList.toggle('hidden', challenge && !iSend);
  $('tapeTools').classList.toggle('hidden', challenge); // so there's no rubbing out mistakes
  $('keyArea').classList.toggle('hidden', challenge && !(iSend && state.phase === 'keying'));
  $('keyArea').classList.toggle('compact', challenge);
  renderSend();

  renderChallenge();
}

/** The Send button, for the sender in a challenge. */
export function renderSend() {
  const show = state.mode === 'challenge' && state.phase === 'keying' && state.sender === me();
  $('sendBtn').classList.toggle('hidden', !show);
  $('sendBtn').disabled = round.sending || !Tape.hasMarks('me');
  $('sendBtn').textContent = round.sending ? 'Sending…' : 'Send message';
}

const signed = n => (n < 0 ? `−${-n}` : `+${n}`);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function renderChallenge() {
  const el = $('challenge');
  if (state.mode !== 'challenge') { el.classList.add('hidden'); el.innerHTML = ''; delete el.dataset.key; return; }
  el.classList.remove('hidden');
  const iSend = state.sender === me();
  const them = esc(themName());
  // Only redraw when something changed, so a half-typed guess isn't wiped
  const redraw = (key, html) => {
    if (el.dataset.key === key) return false;
    el.dataset.key = key;
    el.innerHTML = html;
    return true;
  };

  if (state.phase === 'keying' && iSend) {
    redraw(`k${state.roundId}-${round.myWord}`, `<div class="lead">Your word:</div>
      <div class="secret">${esc(round.myWord || '…')}</div>
      <div class="muted small">Take care: mistakes can't be undone.</div>`);
  } else if (state.phase === 'keying') {
    redraw(`w${state.roundId}-${them}`, `<div class="lead">${them} is keying a secret word…</div>
      <div class="muted small">You'll hear it when they tap Send.</div>`);
  } else if (state.phase === 'guessing' && iSend) {
    redraw(`s${state.roundId}-${them}`, `<div class="lead">Message sent!</div>
      <div class="muted small">${them} is listening and working out the word.</div>`);
    // The sender hears it go too. Their own tape stays as they keyed it.
    if (Net.linked() && !Playback.playing && Playback.playedRound !== state.roundId) Playback.play(state.sent, state.roundId, false);
  } else if (state.phase === 'guessing') {
    if (redraw(`g${state.roundId}`, `<div class="lead" id="listenText"></div>
      <div class="guessrow">
        <input id="guessInput" type="text" maxlength="16" autocomplete="off" autocapitalize="characters"
               spellcheck="false" placeholder="Your guess">
        <button id="guessBtn">Submit</button>
      </div>
      <button id="playBtn" class="ghost playbtn"></button>
      <div class="muted small">Use the code tree to work out each letter.</div>`)) {
      $('guessBtn').onclick = submitGuess;
      $('guessInput').onkeydown = e => { if (e.key === 'Enter') submitGuess(); };
      $('playBtn').onclick = e => { e.currentTarget.blur(); playMessage(); };
    }
    if (Net.linked() && !Playback.playing && Playback.playedRound !== state.roundId) { playMessage(); return; }
    $('listenText').textContent = Playback.playing ? 'Listen…' : 'What was the word?';
    $('playBtn').textContent = Playback.playing ? 'Playing…' : 'Play again';
    $('playBtn').disabled = Playback.playing;
  } else if (state.phase === 'reveal' && state.last) {
    if (Playback.playing) Playback.stop();
    renderReveal(redraw, iSend);
  }
}

function renderReveal(redraw, iSend) {
  const L = state.last;
  let cells = '';
  for (let i = 0; i < Math.max(L.word.length, L.guess.length); i++) {
    const w = L.word[i] || '', g = L.guess[i] || '';
    cells += `<div class="cell ${w && g === w ? 'ok' : 'no'}"><div>${esc(w || '·')}</div><div class="g">${esc(g || '·')}</div></div>`;
  }
  const them = esc(themName());
  const mistakes = plural(L.mistakes, 'sending mistake');
  const why = [`${plural(L.correct, 'letter')} right × 10`];
  if (L.perfect) why.push('20 whole word');
  if (L.bonus) why.push(`${L.bonus} speed`);
  if (L.mistakes) why.push(`${L.extra} for ${mistakes}`);
  const senderWhy = !L.mistakes ? 'Sent perfectly' : L.perfect ? `${mistakes}, but the guess was right` : mistakes;
  if (redraw(`r${state.roundId}`, `<div class="lead">${L.perfect ? 'Perfect guess!' : 'Round over'}: the word was <b>${esc(L.word)}</b></div>
    <div class="compare">${cells}</div>
    ${L.mistakes ? `<div>${iSend ? 'You' : them} sent <b>${esc(L.sent)}</b></div>` : ''}
    <div class="pts" id="guesserPts">${iSend ? them : 'You'} ${signed(L.points)}</div>
    <div class="muted small">${why.join(' + ')}</div>
    <div class="pts" id="senderPts">${iSend ? 'You' : them} ${signed(L.senderPoints)}</div>
    <div class="muted small">${senderWhy}</div>
    <div style="margin-top:10px"><button id="nextBtn">Next round: ${iSend ? 'you guess' : 'you send'}</button></div>`)) {
    $('nextBtn').onclick = () => act({ next: true });
  }
}

export function buildReference() {
  $('refGrid').innerHTML = Object.entries(MORSE)
    .map(([k, v]) => `<div><b>${esc(k)}</b><span>${prettyHtml(v)}</span></div>`).join('');
}

/* Screen Wake Lock */
export let wakeLock = null;
export async function keepAwake() {
  try {
    if ('wakeLock' in navigator && document.visibilityState === 'visible' && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    }
  } catch (e) { /* not supported or refused */ }
}
export function letSleep() { if (wakeLock) wakeLock.release().catch(() => {}); }
