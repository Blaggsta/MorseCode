// The code tree (dah left, dit right; red dits, blue dahs).
import { MORSE, DECODE, prettyHtml } from './morse.js';
import { $, esc } from './state.js';
import { Tape } from './tape.js';

export const Tree = {
  pos: {}, edges: [], nodes: {}, cur: null,
  build() {
    const codes = new Set(['']);
    for (const [ch, c] of Object.entries(MORSE)) {
      if (/^[A-Z0-9]$/.test(ch)) for (let i = 1; i <= c.length; i++) codes.add(c.slice(0, i));
    }
    const has = c => codes.has(c);
    const hasKids = c => has(c + '-') || has(c + '.');
    const wcache = {};
    const width = c => wcache[c] ??= hasKids(c)
      ? ['-', '.'].reduce((w, s) => w + (has(c + s) ? width(c + s) : 0.5), 0) : 1;
    const pos = this.pos;
    const place = (c, x0, d) => {
      pos[c] = { x: x0 + width(c) / 2, d };
      let x = x0;
      if (!hasKids(c)) return;
      for (const s of ['-', '.']) {
        if (has(c + s)) { place(c + s, x, d + 1); x += width(c + s); } else x += 0.5;
      }
    };
    place('', 0, 0);

    const SX = 32, SY = 42, PX = 16, PY = 18;
    const W = width('') * SX + PX * 2, H = 5 * SY + PY * 2 + 4;
    const X = c => PX + pos[c].x * SX, Y = c => PY + pos[c].d * SY;
    const svg = $('treeSvg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    let out = '';
    for (const c of Object.keys(pos)) {
      if (!c) continue;
      const p = c.slice(0, -1), dit = c.endsWith('.');
      out += `<line class="e ${dit ? 'dit' : 'dah'}" data-c="${c}" x1="${X(p)}" y1="${Y(p)}" x2="${X(c)}" y2="${Y(c)}"/>`;
    }
    for (const c of Object.keys(pos)) {
      if (!c) continue;
      const ch = DECODE[c];
      out += ch
        ? `<g class="n" data-c="${c}"><circle cx="${X(c)}" cy="${Y(c)}" r="15"/><text x="${X(c)}" y="${Y(c)}">${ch}</text></g>`
        : `<g class="n blank" data-c="${c}"><circle cx="${X(c)}" cy="${Y(c)}" r="4"/></g>`;
    }
    const rx = X(''), ry = Y('');
    out += `<g class="n on" data-c=""><rect x="${rx - 30}" y="${ry - 11}" width="60" height="22" rx="11" fill="var(--btn)"/>
      <text x="${rx}" y="${ry}" style="fill:var(--btn-ink);font-size:11px">START</text></g>`;
    out += `<text class="lbl dah" x="${rx - 40}" y="${ry}" text-anchor="end" dominant-baseline="central">◀ DAH</text>`;
    out += `<text class="lbl dit" x="${rx + 40}" y="${ry}" dominant-baseline="central">DIT ▶</text>`;
    svg.innerHTML = out;
    this.edges = [...svg.querySelectorAll('.e')];
    this.nodeEls = [...svg.querySelectorAll('.n')];
    // Tap a letter to see its code
    svg.addEventListener('click', e => {
      const g = e.target.closest('.n'); if (!g || !g.dataset.c) return;
      this.show(g.dataset.c, 'tap');
    });
  },
  show(code, who) {
    const key = code + '|' + who;
    if (key === this.cur) return;
    this.cur = key;
    const svg = $('treeSvg');
    svg.classList.toggle('active', !!code);
    for (const e of this.edges) e.classList.toggle('on', !!code && code.startsWith(e.dataset.c));
    for (const n of this.nodeEls) {
      const c = n.dataset.c;
      n.classList.toggle('on', c === '' || (!!code && code.startsWith(c)));
      n.classList.toggle('cur', !!code && c === code);
    }
    const now = $('treeNow');
    if (!code) {
      now.innerHTML = who === 'them' && Tape.hideThem ? '<span class="muted small">hidden in challenge</span>' : '';
      return;
    }
    const label = who === 'me' ? 'Sending' : who === 'them' ? 'Receiving' : '';
    now.innerHTML = `<span class="muted small">${label}</span> ${prettyHtml(code)} = ${esc(DECODE[code] || '?')}`;
  },
};
