# Lille Sign — IRIS 5 Hackathon entry

**Pitch:** Deaf users sign to their phone; Lille (free open-source Android agent) turns ASL into confirmed actions — wallet, reminders, calls, help.

New for IRIS 5 (26–31 Dec 2026): Sign-Speak API adapter (`src/signspeak.mjs`), deterministic ASL-transcript→command layer with confirm-before-act (`src/commands.mjs`), accessible web prototype (`src/server.mjs`). Lille/Fluid are earlier work; judges score only the new layer.

Run: `npm test && npm start` → http://localhost:8787 (demo transcript without key; set `SIGNSPEAK_API_KEY` after portal activation for live IRIS 5).

Privacy: signing video goes to Sign-Speak only when user submits it; no video stored by this prototype. Money actions are prepare-only and need explicit confirmation.

Licence: AGPL-3.0-or-later. Author: Gideon Kanu (Ethuram / Townsville), solo.

Demo (free, no sign-in): https://lille-sign.kanugideontownsville.workers.dev
Demo video (120s, synthetic signing avatar only — no real face): `lille-sign-demo.mp4` in this repo.

Live IRIS 5 evidence (29 Dec 2026): a synthetic signing-avatar clip for
"Open my wallet. Send five dollars to Ameachi." was translated by
`iris.5.glance` (job slrtx_d0c3c009523f4cd39962b19b2eeaa059) to
"I opened my wallet and sent $5 to Ameschi." — confidence 0.999,
segment 0.3–3.6s, usage 3.7 input seconds. The command layer then
requires explicit confirmation before any send. Tests: 6/6.
