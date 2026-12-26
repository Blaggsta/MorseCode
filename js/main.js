// Starts the app and connects the buttons, key and keyboard.
import { CFG } from './config.js';
import { load, save } from './store.js';
import { Tone } from './audio.js';
import { Tape } from './tape.js';
import { Tree } from './tree.js';
import { Net } from './net.js';
import { $ } from './state.js';
import { keyDown, keyUp } from './keying.js';
import { act, sendMessage } from './game.js';
import { askToLeave, toMenu } from './session.js';
import { render, lobbyPanel, lobbyError, joinMsg, buildReference, keepAwake } from './ui.js';

// Offline support. Only on the live site, so local testing never shows old files.
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

function isTyping(e) {
  const t = e.target;
  return t && (t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || (t.tagName === 'INPUT' && t.type !== 'range' && t.type !== 'checkbox'));
}

function init() {
  Tape.init();
  Tree.build();
  buildReference();
  $('treeBox').open = load('tree') !== 'closed';
  $('treeBox').addEventListener('toggle', () => save('tree', $('treeBox').open ? 'open' : 'closed'));
  $('nameInput').value = load('name') || '';
  $('nameInput').addEventListener('change', () => save('name', $('nameInput').value.trim()));

  // Lobby
  $('hostBtn').onclick = () => { Tone.unlock(); lobbyError(''); save('name', $('nameInput').value.trim()); lobbyPanel('waitPanel'); Net.host(); };
  $('joinBtn').onclick = () => { Tone.unlock(); lobbyError(''); save('name', $('nameInput').value.trim()); lobbyPanel('joinPanel'); joinMsg(''); $('codeInput').focus(); };
  $('joinCancel').onclick = () => { if (Net.peer) Net.peer.destroy(); Net.peer = null; lobbyPanel('lobbyMain'); };
  $('waitCancel').onclick = () => { if (Net.peer) Net.peer.destroy(); Net.peer = null; lobbyPanel('lobbyMain'); };
  $('codeInput').addEventListener('input', e => {
    e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, CFG.CODE_LEN);
  });
  const go = () => {
    Tone.unlock();
    const code = $('codeInput').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length !== CFG.CODE_LEN) return joinMsg(`The code is ${CFG.CODE_LEN} characters.`);
    Net.join(code);
  };
  $('joinGo').onclick = go;
  $('codeInput').onkeydown = e => { if (e.key === 'Enter') go(); };

  // Game controls
  $('modeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { b.blur(); act({ mode: b.dataset.mode }); } });
  $('wpmRange').addEventListener('input', e => { $('wpmLabel').textContent = e.target.value + ' WPM'; });
  $('wpmRange').addEventListener('change', e => { act({ wpm: Number(e.target.value) }); e.target.blur(); });
  $('thinkSel').addEventListener('change', e => { act({ think: Number(e.target.value) }); e.target.blur(); });
  $('diffSel').addEventListener('change', e => { act({ diff: e.target.value }); e.target.blur(); });
  $('showDecode').addEventListener('change', e => { e.target.blur(); render(); });
  $('clearTape').onclick = e => { e.currentTarget.blur(); Tape.clear(); };
  $('reconnectBtn').onclick = () => Net.reconnect();
  $('exitBtn').onclick = e => { e.currentTarget.blur(); askToLeave(); };
  $('menuBtn').onclick = toMenu;
  $('leaveBtn').onclick = toMenu;
  $('stayBtn').onclick = () => $('leaveDlg').close();
  // Esc or Android's back button: stay if that's a choice, otherwise go to the menu
  $('leaveDlg').addEventListener('cancel', e => { if ($('stayBtn').classList.contains('hidden')) { e.preventDefault(); toMenu(); } });
  $('sendBtn').onclick = e => { e.currentTarget.blur(); sendMessage(); };
  $('refBtn').onclick = () => $('refDlg').showModal();
  $('refClose').onclick = () => $('refDlg').close();

  // Telegraph key: pointer
  const key = $('key');
  key.addEventListener('pointerdown', e => {
    e.preventDefault();
    Tone.unlock();
    try { key.setPointerCapture(e.pointerId); } catch (_) {}
    keyDown();
  });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) key.addEventListener(ev, keyUp);
  key.addEventListener('contextmenu', e => e.preventDefault());

  // Telegraph key: space bar
  window.addEventListener('keydown', e => {
    if (e.code !== 'Space' || isTyping(e) || document.querySelector('dialog[open]')) return;
    e.preventDefault();
    if (e.repeat) return;
    keyDown();
  });
  window.addEventListener('keyup', e => {
    if (e.code !== 'Space' || isTyping(e)) return;
    keyUp();
    if (!document.querySelector('dialog[open]')) e.preventDefault(); // space still presses a dialog's buttons
  });
  window.addEventListener('blur', keyUp);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') keyUp();
    else { Tone.unlock(); if (Net.conn) keepAwake(); }
  });
  document.addEventListener('pointerdown', () => Tone.unlock(), { capture: true });
  window.addEventListener('pagehide', () => { keyUp(); Net.send({ t: 'bye' }); }); // tell the other end straight away

  render();
}

init();
