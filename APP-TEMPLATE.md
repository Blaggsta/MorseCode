# App template: web apps on GitHub Pages

How we build, publish and update apps that anyone can open from a link, install like a normal app, and use offline. Based on how [Cross Stitch Maker](https://github.com/Blaggsta/CrossStitchMaker) was made.

**To start a new app:** copy this file into the new project folder, fill in section 1, and ask Claude to "read APP-TEMPLATE.md and set up the project, including CLAUDE.md". This is the only file you need to copy: the standard rules for Claude are in section 5.

---

## 1. About this app (fill in)

| | |
|---|---|
| **Name** | |
| **Short name** (under the icon, about 12 letters at most) | |
| **Short id** (lowercase, unique to this app, e.g. `csm`) | |
| **What it does, in one sentence** | |
| **Who it's for** | |
| **Works offline?** | Yes / Partly (say what needs the internet) |
| **What it saves on the device** | |
| **Main colour** | |
| **GitHub repository** | `https://github.com/Blaggsta/<RepoName>` |
| **Live address** | `https://blaggsta.github.io/<RepoName>/` |

**First version must have:**

-

**Not in the first version:**

-

---

## 2. How it works

The app is a website that behaves like an installed app. This is called a **Progressive Web App (PWA)**.

1. The code lives in a GitHub repository.
2. **GitHub Pages** turns the `main` branch into a live website, free.
3. Someone opens the link. The app loads, and a **service worker** (`sw.js`) keeps a copy of its files on their device.
4. They install it, and it gets its own icon and opens full screen.
5. From then on it opens with or without the internet. When they're online, it picks up the latest version.

**Why we do it this way**

- One app works on iPhone, Android, Windows and Mac.
- No app store, developer fees or approval wait.
- No server to run or pay for. All the work happens on the user's device.
- Private: what users make stays on their device unless they share it.
- Sharing the app means sending a link.

**When it's the wrong choice**

- It needs accounts, automatic syncing, or online games with many players or saved scores for everyone. Those need a server. (Two-player games are fine: see section 9.)
- It needs something websites can't do well, such as running in the background, or Bluetooth on iPhone.
- It must be listed in the App Store.
- It needs a secret key or password. Everything on GitHub Pages is public, so a secret can't be hidden there.

## 3. Installing it (copy into the app's README)

- **iPhone / iPad:** open the link in Safari, tap **Share**, then **Add to Home Screen**. Keep **Open as Web App** on.
- **Android:** open the link in Chrome, tap the **⋮** menu, then **Add to Home screen** (or **Install app**), and choose **Install**.
- **Windows / Mac / Linux:** open the link in Chrome or Edge and click the install icon in the address bar.

On Android, choose **Install**, not **Create shortcut**. Install puts the app in the app menu with its own icon and window. A shortcut is closer to a bookmark on the Home Screen. (Menu wording varies a little between phones.)

Open the app once while online so it can store its files. After that it works offline.

**Tell iPhone users to install before saving any work.** The installed app and the Safari page keep separate data. Safari can also clear a website's data after about a week without a visit.

## 4. How it's built

- **Plain HTML, CSS and JavaScript.** No framework and no build step, so the files in the repository are exactly what runs.
- **JavaScript modules**, one job per file. Keep calculations separate from the screen code so they can be tested.
- **No links to other sites' code.** Put any library in `vendor/` with its licence, so it works offline and can't change or vanish.
- **Relative paths only** (`js/main.js`, never `/js/main.js`). The app lives in a sub-folder of the site, so a leading `/` breaks it.
- **Exact upper and lower case in file names.** A Mac usually ignores the difference. GitHub Pages doesn't.
- **Python** is only for helper tools on the Mac. Use a `.venv` if a tool needs packages installed.

```
index.html              the page
manifest.webmanifest    name, icons and colours for installing
sw.js                   offline support
.nojekyll               empty; tells GitHub to publish the files as they are
css/app.css             styling
js/main.js              starts the app and runs the screens
js/store.js             saving on the device
js/...                  one file per job
icons/                  icon-180.png, icon-192.png, icon-512.png
tests/                  automatic tests
tools/serve.py          local test server
vendor/                 other people's code, with licences
README.md               for users: what it is and how to install it
NOTES.md                for us: decisions, what's done, to-do list
CLAUDE.md               rules for Claude
package.json            test and serve commands
.gitignore              files to keep off GitHub
```

**Make it feel like an app**

- Design for a phone first, then check it on a computer.
- Buttons at least 44 px high. Text boxes at least 16 px text, or iPhone zooms in when they're tapped.
- Keep clear of the notch and home bar with `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)`.
- Don't rely on hover. Phones don't have it.
- Show progress for anything that takes more than a second. Put slow work in a Web Worker so the screen doesn't freeze.
- Write messages in plain English that say what to do next.

## 5. Starter files

Replace `My App` and `myapp` everywhere with the app's name and short id.

### `index.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>My App</title>
  <meta name="description" content="What it does, in one sentence.">
  <meta name="theme-color" content="#8b2e3c">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="My App">
  <link rel="manifest" href="manifest.webmanifest">
  <link rel="icon" href="icons/icon-192.png" type="image/png">
  <link rel="apple-touch-icon" href="icons/icon-180.png">
  <link rel="stylesheet" href="css/app.css">
</head>
<body>
  <header><h1>My App</h1></header>
  <main id="app"></main>
  <script type="module" src="js/main.js"></script>
</body>
</html>
```

### `manifest.webmanifest`

```json
{
  "name": "My App",
  "short_name": "My App",
  "description": "What it does, in one sentence.",
  "start_url": "./",
  "scope": "./",
  "display": "standalone",
  "background_color": "#faf7f2",
  "theme_color": "#8b2e3c",
  "icons": [
    { "src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

### `sw.js`

```js
// Offline support. Network first, so updates show straight away, falling back
// to the stored copy when there's no connection.
// App files only: what the user saves lives in IndexedDB, never here.
const PREFIX = "myapp-v";
const CACHE = PREFIX + "1"; // raise this number on every release

// Every file the app needs offline. Add new files here.
const SHELL = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/app.css",
  "js/main.js",
  "js/store.js",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
];

self.addEventListener("install", (e) => {
  // "reload" skips the browser's own cache, so we never store an old copy.
  const files = SHELL.map((path) => new Request(path, { cache: "reload" }));
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(files)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  // Our other apps share this web address, so remove only THIS app's old caches.
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(respond(e, req));
});

async function respond(e, req) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req, { cache: "no-cache" }); // always check for a newer copy
    if (res.status === 200) e.waitUntil(cache.put(req, res.clone()));
    return res;
  } catch (err) {
    const hit = await cache.match(req, { ignoreSearch: true })
      || (req.mode === "navigate" && await cache.match("index.html"));
    if (hit) return hit;
    throw err;
  }
}
```

### `js/main.js`

```js
import { loadAll, save } from "./store.js";

// Offline support. Only on the live site, so local testing never shows old files.
if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

const app = document.getElementById("app");
const items = await loadAll();
app.textContent = `Saved items: ${items.length}`;
```

### `js/store.js`

```js
// Saving on this device, in IndexedDB.
//
// Updates must never lose saved data:
// - Every record has a version, `v`. When the format changes, raise
//   RECORD_VERSION and add a step to migrate().
// - Raise DB_VERSION only to ADD a store. Never delete or empty one.
const DB_NAME = "myapp"; // unique to this app: our apps share one web address
const DB_VERSION = 1;
const STORE = "items";
export const RECORD_VERSION = 1;

/** Bring a record from any older version up to date. */
export function migrate(rec) {
  const r = { ...rec };
  // Example: if (r.v === 1) { r.newSetting = "default"; r.v = 2; }
  return r;
}

let dbPromise = null;
function openDb() {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "id" });
    };
    req.onsuccess = () => {
      // If a newer version opens in another tab, let it upgrade.
      req.result.onversionchange = () => { req.result.close(); dbPromise = null; };
      resolve(req.result);
    };
    req.onerror = () => { dbPromise = null; reject(req.error); };
  });
  return dbPromise;
}

async function run(mode, action) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = action(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}

export async function loadAll() {
  return (await run("readonly", (s) => s.getAll())).map(migrate);
}

/** Save a record. It needs an `id`, e.g. crypto.randomUUID(). */
export async function save(rec) {
  navigator.storage?.persist?.().catch(() => {}); // ask the browser to keep our data
  await run("readwrite", (s) => s.put({ ...rec, v: RECORD_VERSION }));
}

export async function remove(id) {
  await run("readwrite", (s) => s.delete(id));
}
```

### `css/app.css`

```css
:root {
  --bg: #faf7f2;
  --ink: #2b2522;
  --accent: #8b2e3c;
}
* { box-sizing: border-box; }
[hidden] { display: none !important; }
body {
  margin: 0;
  font: 16px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: var(--bg);
  color: var(--ink);
  -webkit-text-size-adjust: 100%;
  padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
}
header, main { padding: 12px 16px; }
h1 { margin: 0; font-size: 20px; color: var(--accent); }
button { min-height: 44px; font: inherit; }
input, select, textarea { font: inherit; } /* 16px stops iPhone zooming in */
```

### `tools/serve.py`

```python
"""Run the app on this Mac: python3 tools/serve.py, then open http://localhost:8001

Tells the browser never to keep old copies, so refreshing shows the latest changes.
"""
import functools
import http.server
import pathlib

PORT = 8001
ROOT = pathlib.Path(__file__).resolve().parent.parent


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    handler = functools.partial(Handler, directory=str(ROOT))
    with http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler) as server:
        print(f"Open http://localhost:{PORT}  (Ctrl + C to stop)", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
```

### `package.json`

```json
{
  "name": "myapp",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test tests/*.test.mjs",
    "serve": "python3 tools/serve.py"
  }
}
```

### `.gitignore`

```
.DS_Store
.venv/
__pycache__/
node_modules/
```

### `CLAUDE.md`

The standard rules for Claude. This has to be its own file, named exactly `CLAUDE.md`, in the project's main folder, because Claude reads that file automatically at the start of every session. Add any rules that only apply to one app at the bottom.

```
# Rules for Claude

Read APP-TEMPLATE.md (how we build apps) and NOTES.md (this app's decisions and to-do list) before starting work.

## Git
- Only use read-only git commands unless authorised otherwise.
- Ask before every commit, tag, push, branch or merge. Approval for one doesn't cover the next.
- One commit per feature. Tag every release.
- Never push until the user has tested the change and said to push. `main` is the live app.

## Building
- Structure the project as its requirements need, starting from the layout in APP-TEMPLATE.md.
- Plain HTML, CSS and JavaScript. No framework and no build step.
- The app must work offline, except for features that need live information.
- Keep libraries in vendor/ with their licences. Don't load code from other sites.
- Use a Python venv, installing one if needed, when it's a safer way to test, build or run.

## Users' data
- Updates must never lose saved data. Convert old records, never wipe them.
- What users make stays on their device. Never upload it without asking the user first.
- Never put passwords, keys or personal files in the repository. It's public.

## Before saying it's done
- Run the tests and try the change in the running app. Say what wasn't tested.
- Follow the release checklist in APP-TEMPLATE.md for every release.
- Keep NOTES.md up to date.

## This app only
-
```

### Icons

Start with one square 512 × 512 PNG with no transparency. Keep the picture inside the middle 80%, because Android may trim the edges to a circle. Then make the other sizes on the Mac:

```
sips -z 192 192 icons/icon-512.png --out icons/icon-192.png
sips -z 180 180 icons/icon-512.png --out icons/icon-180.png
```

## 6. Putting it live (once per app)

1. On GitHub, create a **public** repository. A free account needs it to be public to use Pages.
2. Push the project to the `main` branch.
3. In the repository, go to **Settings → Pages**. Under **Source** choose **Deploy from a branch**, then **main** and **/ (root)**, and **Save**.
4. Wait a minute or two. Progress is in the **Actions** tab.
5. Open `https://blaggsta.github.io/<RepoName>/`. Upper and lower case matter in the repository name.
6. Install it on a real phone, turn on airplane mode, and check that it still opens and works.

**Everything in the repository is public**, including `NOTES.md` and old commits. Never commit passwords, keys, personal photos or other people's copyrighted work.

## 7. How we develop

1. **Agree what it does first.** Fill in section 1, and settle the questions that change the design before writing code.
2. **Build one feature at a time**, starting with the smallest version that's useful.
3. **Test on the Mac.** Run `npm test`, then `python3 tools/serve.py`, and try it at http://localhost:8001. Nothing is pushed yet.
4. **Save good points.** When a feature is right, commit it before starting the next, so there's always a good version to go back to. One commit per feature.
5. **Release only once it's approved.** Follow the checklist below.
6. **Write it down.** `NOTES.md` records what was decided and why, what's done, and what's next.

**Version numbers:** `v1.0` is the first release. A big new feature goes up a whole number (`v2.0`). A fix or small improvement goes up a decimal (`v2.1`).

**Branches:** while we're the only users, work goes straight onto `main`. Once other people rely on the app, give each update its own branch and merge it only after testing, because whatever is on `main` is live.

**Testing before release, when it matters:** offline use and installing only work fully over https. For risky changes, make a second repository (e.g. `<RepoName>-test`) with its own Pages site.

### Release checklist

- [ ] Tests pass, and the app has been tried on the Mac
- [ ] New files are in the `SHELL` list in `sw.js` (**one wrong name there stops offline working**)
- [ ] The `CACHE` number in `sw.js` has gone up
- [ ] If saved data changed: `RECORD_VERSION` is up, `migrate()` has a new step, and data saved by the old version still opens
- [ ] `NOTES.md` is updated
- [ ] Committed, tagged (`git tag -a v1.1 -m "What changed"`), and pushed with the tag (`git push origin main v1.1`)
- [ ] The live app has been checked on a phone, online and in airplane mode

### How users get updates

They don't have to do anything. The app loads the new version the next time it starts while online. If it was only paused in the background, they may need to close it fully and open it again.

## 8. Rules for saved data

1. **An update must never lose what someone saved.** Convert old data to the new format. Never wipe it.
2. **Give every record a version number from the first release.**
3. **Keep saved data in IndexedDB**, never in the service worker's cache, which gets cleared by updates.
4. **Use the app's short id in every storage name.** All our apps share the address `blaggsta.github.io`, so they share one storage area. Two apps that both use a database called `data` would damage each other's.
5. **Save finished results, not just the settings**, if a later update could change how they come out.
6. **Offer a backup.** Data exists only on that device and may go if the app is deleted. If people would be upset to lose it, add "Export to a file" and "Import".

## 9. Apps that need live information (weather, news, scores)

- The app itself should still open offline. Only the live information needs a connection.
- Save the last result, and show it offline with its age: "Last updated 9:40 this morning".
- Say clearly when there's no connection. Don't show a blank screen or an endless spinner.
- Choose a service that needs **no secret key** and allows use directly from web pages (this is called CORS). Any key in the app can be read by anyone.
- Check the service's free limits and whether it needs a credit on screen.
- `sw.js` above only handles our own files, so live information is always fetched fresh. Saving the last result is the app's job, in `store.js`.

### Two devices playing together

Our Morse code game does this with [PeerJS](https://peerjs.com), kept in `vendor/peerjs/`.

- One player gets a code and the other types it in. PeerJS's free public server introduces the two devices, then messages normally go directly between them.
- Both devices need internet to connect. To keep playing they still need a network: the same Wi-Fi, or the internet if they're in different places.
- Some networks block direct connections. Messages may then go through a relay server, or the devices may not connect at all.
- We don't control the PeerJS server. If it's down, nobody can start a two-player game, so include something to do alone or offline.
- Start the game codes with the app's short id, so they can't clash with other apps using the same server.

## 10. Limits and things we've learned

- **GitHub Pages limits:** about 1 GB per site and 100 GB of downloads a month. A single file can't be over 100 MB. It isn't meant for running an online shop or a paid service.
- **Large extras** (such as Cross Stitch Maker's 45 MB cut-out tool) should download only when first used, with a progress message. Give them their own cache so app updates don't download them again.
- **GitHub compresses some downloads**, so the reported size can be smaller than the real file. Don't use it to check that a download finished.
- **Large pushes can fail.** `git -c http.postBuffer=524288000 push` fixed it for us.
- **Phones are slower than the Mac.** Try heavy features on the oldest phone you want to support.
- **iPhone and Android differ** in sharing and saving files. Test both, and offer a plain download as well as Share where it helps.
- **Check licences** before using other people's code, data, pictures, sounds or fonts, and keep the licence in the project.
