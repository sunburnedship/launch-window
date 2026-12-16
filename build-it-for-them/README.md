# Build It For Them

A 30-minute, teacher-run classroom game about product development, made for ASU's Technological Entrepreneurship and Management (TEM) program. Teams of 2 or 3 (or solo players) design a smart band for one of three customers. The leaderboard shows Investor Buzz until launch day, then switches to Customer Adoption.

## Links (once this folder is on GitHub Pages)

- Teacher screen: `https://sunburnedship.github.io/launch-window/build-it-for-them/host.html`
- Students: `https://sunburnedship.github.io/launch-window/build-it-for-them/` (the teacher screen shows a QR code with the class code built in)

## Files

| File | What it is |
| --- | --- |
| `index.html` | Student phone app |
| `host.html` | Teacher screen: room code, QR code, "Say this" scripts, timer, live polls and leaderboard |
| `engine.js` | All game content and scoring. Edit customers, features and tuning here |
| `simulate.js` | Balance test: `node simulate.js` |
| `sync.js` | Live sync, adapted from Launch Window. Same Firebase data model and rules |
| `qrcode.js` | QR code generator (MIT license, Kazuhiko Arase) |
| `assets/` | Official 2026 TEM logos (from the TEM Logo Systems folder), ASU Fulton lockups, favicon and the TEM brochure PDF |

The game uses Launch Window's `../firebase-config.js`, so both games share one Firebase project. If live sync is unavailable, students can still play solo.

## Privacy

The game stores no names, emails or other personal information. Students enter a made-up team name. Room data lives in Firebase only during the session, and the teacher's **End session** button deletes it. The brochure is a direct download, and the "Hear from ASU" button goes to ASU Admission's own request form.
