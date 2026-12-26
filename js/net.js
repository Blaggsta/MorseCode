// Connecting two devices, using PeerJS (loaded by index.html as window.Peer).
// PeerJS's public server only introduces the players. Once they're linked we leave it, and
// everything they send goes over the Wi-Fi they share.
import { CFG } from './config.js';
import { $, esc, themName } from './state.js';
import { setStatus, showBanner, lobbyPanel, lobbyError, joinMsg } from './ui.js';
import { onConnected, onDisconnected, onMessage } from './session.js';

// No internet helpers (STUN) or relays (TURN), so only devices on the same network can link up.
const WIFI_ONLY = { config: { iceServers: [] } };
const SAME_WIFI = 'Check that both devices are on the same Wi-Fi. Guest Wi-Fi often blocks this.';

const offline = next => `No internet connection. Check your Wi-Fi, then ${next}.`;
const problem = (e, next) => (e.type === 'network' || !navigator.onLine
  ? offline(next) : `Connection problem: ${e.type || e.message}`);
const inGame = () => !$('game').classList.contains('hidden');

export const Net = {
  otherVersion: null, // the other player's CFG.VERSION, from their hello
  joinTimer: null, peer: null, conn: null, code: null, isHost: false, lastSeen: 0, hb: null,

  genCode() {
    let c = '';
    const a = new Uint32Array(CFG.CODE_LEN);
    crypto.getRandomValues(a);
    for (const n of a) c += CFG.CODE_CHARS[n % CFG.CODE_CHARS.length];
    return c;
  },

  host() {
    if (!window.Peer) return lobbyError("Part of the app didn't load. Close it, then open it again.");
    if (!navigator.onLine) { lobbyPanel('lobbyMain'); return lobbyError(offline('try again')); }
    this.isHost = true;
    this.code = this.genCode();
    $('waitCode').textContent = this.code;
    $('waitMsg').textContent = 'Registering…';
    const peer = this.peer = new Peer(CFG.PEER_PREFIX + this.code, WIFI_ONLY);
    peer.on('open', () => {
      $('waitMsg').textContent = 'Waiting for the other player to join with this code…';
      setStatus('wait', `Waiting for player · code ${this.code}`);
    });
    peer.on('connection', c => this.accept(c));
    peer.on('disconnected', () => {
      // Lost the matchmaker while still waiting for a player, so register again.
      setTimeout(() => { if (this.peer === peer && !this.linked() && !peer.destroyed && peer.disconnected) peer.reconnect(); }, 1500);
    });
    peer.on('error', e => {
      if (this.peer !== peer) return;
      if (e.type === 'unavailable-id') { // code taken: pick another
        peer.destroy(); this.host();
        if (inGame()) showBanner(`Disconnected. They can join again with the new code <b>${this.code}</b>.`, false);
        return;
      }
      console.warn('Peer error', e);
      if (!this.conn) $('waitMsg').textContent = problem(e, 'tap Cancel and host again');
    });
  },

  linked() { return !!(this.conn && this.conn.open); },

  accept(c) {
    if (this.linked()) { c.on('open', () => c.close()); return; } // one player only
    this.bind(c);
  },

  join(code) {
    if (!window.Peer) return joinMsg("Part of the app didn't load. Close it, then open it again.");
    this.isHost = false;
    this.code = code;
    this.conn = null;
    if (this.peer) this.peer.destroy();
    joinMsg('Connecting…', true);
    setStatus('wait', 'Connecting…');
    const peer = this.peer = new Peer(WIFI_ONLY);
    clearTimeout(this.joinTimer);
    this.joinTimer = setTimeout(() => { if (this.peer === peer && !this.linked()) this.joinFailed(`Couldn't connect. ${SAME_WIFI}`); }, CFG.JOIN_MS);
    peer.on('open', () => this.bind(peer.connect(CFG.PEER_PREFIX + code, { reliable: true })));
    peer.on('error', e => {
      console.warn('Peer error', e);
      if (this.peer !== peer || this.linked()) return;
      this.joinFailed(e.type === 'peer-unavailable'
        ? `No game found with code ${code}.${inGame() ? ' Wait a few seconds, then try again.' : ''}` : problem(e, 'try again'));
    });
  },

  joinFailed(msg) {
    clearTimeout(this.joinTimer);
    const peer = this.peer;
    this.peer = this.conn = null;
    if (peer) peer.destroy();
    if (inGame()) { setStatus('off', 'Disconnected'); showBanner(esc(msg)); } else joinMsg(msg);
  },

  bind(c) {
    this.conn = c;
    let opened = false;
    c.on('open', () => {
      opened = true;
      clearTimeout(this.joinTimer);
      this.lastSeen = performance.now();
      this.peer.disconnect(); // introduced: leave the server. The link to the other player stays up.
      onConnected();
    });
    c.on('data', d => { if (this.conn !== c) return; this.lastSeen = performance.now(); onMessage(d); });
    c.on('close', () => this.lost(c));
    c.on('error', e => { console.warn('Conn error', e); if (opened) this.lost(c); else this.neverOpened(c); });
  },

  // Introduced, but the two devices couldn't reach each other.
  neverOpened(c) {
    if (this.conn !== c) return;
    if (!this.isHost) return this.joinFailed(`Couldn't connect. ${SAME_WIFI}`);
    this.conn = null;
    if (!inGame()) $('waitMsg').textContent = `Someone tried to join but couldn't connect. ${SAME_WIFI}`;
  },

  lost(c) {
    if (this.conn !== c) return;
    this.conn = null;
    try { c.close(); } catch (e) {}
    if (this.isHost && this.peer && this.peer.disconnected && !this.peer.destroyed) this.peer.reconnect(); // so they can rejoin
    onDisconnected();
  },

  /** End everything on purpose. Nobody can rejoin this game afterwards. */
  shutdown() {
    const { peer, conn } = this;
    this.peer = this.conn = this.code = this.otherVersion = null; // first, so closing isn't mistaken for a dropped line
    clearTimeout(this.joinTimer);
    clearInterval(this.hb);
    if (peer) setTimeout(() => { if (conn) conn.close(); peer.destroy(); }, 300); // let the last message go
  },

  send(m) { if (this.conn && this.conn.open) { try { this.conn.send(m); } catch (e) {} } },

  startHeartbeat() {
    clearInterval(this.hb);
    this.hb = setInterval(() => {
      if (!this.conn || !this.conn.open) return;
      this.send({ t: 'ping' });
      if (performance.now() - this.lastSeen > CFG.DEAD_MS) this.lost(this.conn);
    }, CFG.HEARTBEAT_MS);
  },

  reconnect() {
    if (this.isHost) {
      if (this.peer && this.peer.disconnected && !this.peer.destroyed) this.peer.reconnect();
      showBanner(`Waiting for ${esc(themName())} to rejoin with code <b>${this.code}</b>…`, false);
    } else {
      this.join(this.code);
    }
  },
};
