// One wrong name in SHELL stops offline working, so check it against the real files.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const shell = [...read('sw.js').match(/const SHELL = \[([\s\S]*?)\];/)[1].matchAll(/"([^"]+)"/g)].map(m => m[1]);

test('SHELL matches the files, including upper and lower case', () => {
  const actual = ['./', 'index.html', 'manifest.webmanifest'];
  for (const dir of ['css', 'js', 'icons', 'vendor/peerjs']) {
    for (const f of readdirSync(new URL(dir + '/', root))) {
      if (/\.(css|js|png)$/.test(f)) actual.push(`${dir}/${f}`);
    }
  }
  assert.deepEqual([...shell].sort(), actual.sort());
});

test('play stays on the Wi-Fi: no internet or relay servers', () => {
  const net = read('js/net.js');
  assert.match(net, /WIFI_ONLY = \{ config: \{ iceServers: \[\] \} \}/);
  for (const [, args] of net.matchAll(/new Peer\((.*?)\);/g)) assert.match(args, /WIFI_ONLY$/);
});

test('the page loads nothing from other sites or from a leading /', () => {
  for (const [, url] of read('index.html').matchAll(/(?:src|href)="([^"]+)"/g)) {
    assert.doesNotMatch(url, /^(\/|https?:)/);
    assert.ok(shell.includes(url), url);
  }
});
