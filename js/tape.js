// The two paper tapes, and working out where letters and words end.
import { DECODE, classify, pauses } from './morse.js';
import { $, state, unitMs } from './state.js';
import { Tree } from './tree.js';

export const Tape = {
  // 'me' = what I transmit (Sent tape), 'them' = what I receive (Received tape)
  src: { me: null, them: null },
  hideThem: false,
  fresh(who) { return { el: $(who === 'me' ? 'txTape' : 'rxTape'), grp: null, live: null, t0: 0, lt: null, wt: null, text: '', codes: [] }; },
  init() { this.src.me = this.fresh('me'); this.src.them = this.fresh('them'); },
  clear() {
    for (const k of ['me', 'them']) {
      const old = this.src[k];
      clearTimeout(old.lt); clearTimeout(old.wt);
      const s = this.src[k] = this.fresh(k);
      s.el.innerHTML = '';
      if (old.live) { // key is still held: keep the mark going
        s.live = old.live; s.t0 = old.t0;
        s.grp = this.newGroup(k); s.grp.sym.appendChild(s.live);
      }
    }
    Tree.show('', null);
    this.renderText();
  },
  newGroup(who) {
    const el = document.createElement('div');
    el.className = 'grp';
    const sym = document.createElement('div'); sym.className = 'sym';
    const ltr = document.createElement('div'); ltr.className = 'ltr';
    el.append(sym, ltr);
    this.src[who].el.appendChild(el);
    return { el, sym, ltr, code: '' };
  },
  down(who) {
    const s = this.src[who];
    clearTimeout(s.lt); clearTimeout(s.wt);
    if (!s.grp) s.grp = this.newGroup(who);
    const m = document.createElement('span');
    m.className = 'mark live';
    m.style.width = '8px';
    s.grp.sym.appendChild(m);
    s.live = m; s.t0 = performance.now();
    this.tree(who, s.grp.code + '.');
    this.scroll(who);
    this.animate();
  },
  up(who, dur) {
    const s = this.src[who];
    if (!s.live) return;
    const sym = classify(dur, unitMs());
    s.live.className = 'mark ' + (sym === '.' ? 'dot' : 'dash');
    s.live.style.width = '';
    s.live = null;
    if (!s.grp) s.grp = this.newGroup(who);
    s.grp.code += sym;
    this.tree(who, s.grp.code);
    const wait = pauses(state.think, unitMs());
    s.lt = setTimeout(() => this.endLetter(who), wait.letter);
    s.wt = setTimeout(() => this.endWord(who), wait.word);
    this.scroll(who);
  },
  endLetter(who) {
    const s = this.src[who];
    if (!s.grp || !s.grp.code) return;
    const ch = DECODE[s.grp.code] || '?';
    s.grp.ltr.textContent = ch;
    s.grp.el.classList.add('done'); // draws the dividing line
    s.text += ch;
    s.codes.push(s.grp.code);
    s.grp = null;
    this.scroll(who);
    this.renderText();
  },
  /** End the letter now, without waiting for the pause. */
  finishLetter(who) {
    const s = this.src[who];
    clearTimeout(s.lt); clearTimeout(s.wt);
    this.endLetter(who);
  },
  hasMarks(who) { const s = this.src[who]; return s.codes.length > 0 || !!(s.grp && s.grp.code); },
  endWord(who) {
    const s = this.src[who];
    const gap = document.createElement('div');
    gap.className = 'gap';
    s.el.appendChild(gap);
    if (s.text && !s.text.endsWith(' ')) s.text += ' ';
    this.scroll(who);
  },
  // Light up the path on the code tree (received letters stay dark when decoding is hidden)
  tree(who, code) {
    if (who === 'them' && this.hideThem) return Tree.show('', 'them');
    Tree.show(code, who);
  },
  animate() {
    if (this._raf) return;
    const step = () => {
      let any = false;
      const now = performance.now(), u = unitMs();
      for (const k of ['me', 'them']) {
        const s = this.src[k];
        if (!s.live) continue;
        any = true;
        const e = now - s.t0, long = e >= 2 * u;
        s.live.style.width = Math.min(8 + (e / u) * 7, 60) + 'px';
        if (s.live.classList.contains('long') !== long) {
          s.live.classList.toggle('long', long);
          this.tree(k, (s.grp ? s.grp.code : '') + (long ? '-' : '.')); // preview: dit becomes dah
        }
      }
      this._raf = any ? requestAnimationFrame(step) : null;
    };
    this._raf = requestAnimationFrame(step);
  },
  scroll(who) { const el = this.src[who].el; el.scrollLeft = el.scrollWidth; },
  renderText() {
    $('txText').textContent = this.src.me.text;
    $('rxText').textContent = this.hideThem ? (this.src.them.text.trim() ? '(hidden)' : '') : this.src.them.text;
  },
};
