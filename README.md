# Morse Telegraph

A two-player Morse code game. One player keys Morse and each press goes **live** to the other device. The receiver
hears the tone as it's keyed and watches the dots and dashes build up on a paper tape.

**Open it here:** <https://blaggsta.github.io/MorseCode/>

## Installing it

- **iPhone / iPad:** open the link in Safari, tap **Share**, then **Add to Home Screen**. Keep **Open as Web App** on.
- **Android:** open the link in Chrome, tap the **⋮** menu, then **Add to Home screen** (or **Install app**), and choose
  **Install**.
- **Windows / Mac / Linux:** open the link in Chrome or Edge and click the install icon in the address bar.

Open the app once while online so it can store its files. After that it opens without the internet, but you still need
the internet for a moment to connect to another player.

## Connecting
1. On one device, enter your name and tap **Host game**. A 4-letter code appears, for example `K7QX`.
2. On the other device, tap **Join game** and type the code.
3. That's it. A public server introduces the two devices, which needs the internet for a moment. After that, the
   Morse goes only over your Wi-Fi.

**Both devices must be on the same Wi-Fi.** You can't play over mobile data or from different places.

If the line drops, tap **Reconnect** on the joining device. The host keeps the same code. If it says no
game was found, wait a few seconds and try again.

Tap **Exit** to end the game and go back to the first screen. The other player is told, and goes back too.

## Keying
- **Phones and tablets:** press and hold the brass telegraph key.
- **Keyboards:** hold the **space bar**.

This is a straight key, so the length of the press decides the symbol. One *unit* is `1200 ÷ WPM` ms (100 ms at
12 WPM).

| What | Length |
|---|---|
| Dot (·) | a press shorter than 2 units (aim for 1) |
| Dash (–) | a press 2 units or longer (aim for 3) |
| End of a letter | stop for the **Time to think** (3 seconds to start with) |
| End of a word | stop for 2½ times as long (7½ seconds) |

**Time to think** is how long you can pause between dots and dashes while you look at the chart. Both players share the
setting. Choose **None** for real Morse timing: 1 unit between symbols, 3 between letters and 7 between words.

There are two separate tapes. **Received** shows what the other player keyed, and **You sent** shows your own.
Each tape has its decoded text beside its heading. A line marks the end of each letter, and a double line the end of a word. Dits are red and dahs are blue.

**Code tree.** Start at START. Every dit goes right along a red line and every dah goes left along a blue
line, and wherever you stop is the letter. The path lights up live as you key or receive, and a press turns
from red to blue once it's long enough to count as a dah. Tap any letter on the tree to see its code. You can
fold the tree away by tapping its heading.

Both players share the speed slider (5–25 WPM). If your dots keep turning into dashes, turn the speed down.
Tap **A·–** for the Morse alphabet.

## Modes
**Free play.** An open telegraph line where either player can key at any time. Your marks on the tape are
orange and theirs are blue. Untick **Show decode** to practise reading the incoming Morse yourself.

**Challenge.** Each round, one player sends and the other guesses:
1. The sender sees a secret word that only appears on their screen.
2. The sender keys the whole word, then taps **Send message**. Mistakes can't be undone. The other player hears nothing
   until then.
3. The message beeps out on both devices and appears on the guesser's tape, with the decoded letters hidden. **Play again**
   repeats it.
4. The guesser works it out with the code tree, types a guess and taps **Submit**.
5. Both screens show the word, the guess and the points. **Next round** swaps roles.

| Points | |
|---|---|
| Guesser: each letter in the right place | +10 |
| Guesser: whole word right | +20 |
| Guesser: quick guess | up to +30, shrinking over 10 seconds a letter once the message has played |
| Guesser: each mistake the sender made | +20 |
| Sender: each mistake, if the guess is wrong | −20 |

So it pays to send carefully. Scores can go below zero. Rounds come in pairs, and both players get a word of the same
length. Pick Easy, Medium or Hard words from the drop-down; a change starts with the next pair.

## Troubleshooting
- **No sound on iPhone:** turn off the silent switch. Web audio follows it.
- **"No game found with that code":** check the code, and make sure the host's screen still shows it.
- **"Couldn't connect":** put both devices on the same Wi-Fi, and turn off any VPN. Guest, hotel and work Wi-Fi often stops
  devices talking to each other, so use your home Wi-Fi.
- **"No internet connection":** the app opens offline, but both players must be online to connect.

## Credits
Connections use [PeerJS](https://peerjs.com) (MIT licence, in `vendor/peerjs/`).
