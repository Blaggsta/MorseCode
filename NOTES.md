# Notes

## About this app
- **What it is:** Morse Telegraph (short name Morse, short id `morse`), a two-player Morse code game. Key on one device and it plays live on the other.
- **Who it's for:** children learning with the chart. Two people on the same Wi-Fi, each with their own phone, tablet or computer.
- **Saved on the device:** your name, and whether the code tree is open.
- **Address:** https://blaggsta.github.io/MorseCode/
- **Both players need the same version for Challenge.** Raise `VERSION` in `js/config.js` if its rules or messages change.
- **Not included yet:** practising alone.

## Decisions
- **Split into files.** The app began as one file, `Morse_Code.html`. It was split up to follow APP-TEMPLATE.md. The game plays the same.
- **PeerJS 1.5.4 is in `vendor/`**, not loaded from unpkg.com, so the app opens offline. Only its source map comment was removed.
- **Wi-Fi only.** PeerJS's free public server introduces the two players, then both devices leave it. PeerJS's usual internet and relay servers are switched off (`WIFI_ONLY` in `js/net.js`), so play stays on the shared Wi-Fi. The host goes back to the server only if the line drops, so the other player can rejoin.
- **We don't control that server.** If it's down, nobody can start a game, though a game already running carries on.
- **Time to think.** The game is for children following the chart, so a letter ends after 3 seconds of silence, not real Morse's 3 units (0.3 seconds at 12 WPM). Both players share the setting, because each device works out the letters itself.
- **Chrome on the Mac can't connect.** Tested 24 Dec 2026: macOS blocks Chrome from reaching devices on the Wi-Fi, even with Local Network switched on. The game and the hub are fine. Use another browser on that Mac.
- **Challenge rules (Dec 2026).** The sender keys privately and taps Send, so slow keying doesn't cost the guesser time. A sending mistake is worth 20 points to the guesser, and costs the sender 20 if the guess is wrong. With only 10 each way, spoiling a letter on purpose could still pay, because the guesser loses the 20 for a whole word. Scores can go below zero so the penalty always counts.
- **Rounds come in pairs** with the same word length and difficulty, so each player can score the same.
- **Settings are in localStorage, not IndexedDB.** There are only two (name, and code tree open or closed), and losing them does no harm. Use IndexedDB if we ever save scores or messages.
- **Your name goes to the other player** when you connect. Nothing else saved on the device is sent.

## Done
- `v1.1` (`CACHE` 8), Dec 2026: the Git history was restarted, so older commits and the `v1.0` tag are gone. After a fresh clone, set the GitHub noreply email again for this project (`git config user.email`) before committing. The app itself is unchanged.
- `v1.0` tagged on 24 Dec 2026, after testing on two real devices.
- In Challenge, the message sounds on both devices as it plays.
- Challenge mode reworked: Send button, playback, mistake points and matching word lengths.
- Exit button. Leaving on purpose ends the game for both players (`leave` message). Closing the app or losing the line doesn't, so that player can still rejoin.
- Dividing lines between letters on both tapes, and a double line after a word.
- Two real devices played together over a phone hotspot. It also works on the home Wi-Fi, between a phone and Safari on the Mac.
- Live on GitHub Pages.
- Converted to an installable app with offline opening, icons and tests.
- Clear messages when there's no internet.

## To do
- [ ] Check on real phones: Time to think, and opening in airplane mode.
- [ ] Delete `Morse_Code.html` (the original single file) from the Mac when it is no longer wanted. It is kept off GitHub by .gitignore.

## Ideas
- Practise alone, which would work fully offline.
