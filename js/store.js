// Remembering small settings on this device: your name, and whether the tree is open.
// These are optional, so if storage is blocked the app carries on without them.
// Our apps share one web address, so every key starts with "morse-".
// Anything bigger or harder to replace belongs in IndexedDB (see APP-TEMPLATE.md section 8).
const PREFIX = 'morse-';

export function load(key) {
  try { return localStorage.getItem(PREFIX + key); } catch { return null; }
}

export function save(key, value) {
  try { localStorage.setItem(PREFIX + key, value); } catch { /* storage blocked or full */ }
}
