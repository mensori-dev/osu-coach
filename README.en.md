# osu! Coach

[Русский](README.md) | **English**

An unofficial coach for osu! on Windows: it watches a live play through [tosu](https://tosu.app), reads your local
database (osu!.db and scores.db), shows progress and tells you what to work on next. No AI and no magic: every
verdict is computed from your own scores. The interface is English and Russian, switched in Settings.

> Not affiliated with osu! or ppy. osu! is a trademark of ppy Pty Ltd.

## What it does

- **Live mode** — accuracy, combo, pp, UR, map progress and hit errors in real time.
- **Play breakdowns** — the last 10 plays with a verdict, a comparison against your usual level and a concrete
  piece of advice.
- **Replay analysis** — drop in an `.osr`, and the app finds the map in your database and shows **where** it fell
  apart: on streams or on jumps, at which second, early or late.
- **Progress** — accuracy by day, star-rating steps, “you are here” and the next goal in pp. You can see whether you
  are growing or standing still.
- **Plan** — skill goals and maps from your own library: what to push for accuracy, where to step above comfort.
- **Session** — seven stages from your maps, comfort and above. Accuracy and miss targets come from your own
  results, stages are credited automatically, and at the end you get an honest verdict: settled in, improved, or
  close to your ceiling.
- **Maps** — fast search by title, artist or mapper, plus suggestions for your taste: favourite artists and mappers,
  tempo, length. A foreign genre is never mixed in silently.
- **Warm-up** — three maps for today: warm-up, form, endurance.
- **Profile** — facts about how you play: comfort, ceiling, favourite mappers and time of day.
- **Adaptive theme** — colours and background follow the cover of the current map.
- **Updates** — when a new version is out, a quiet “update” bar appears at the bottom. Nothing downloads on its own.

Everything updates by itself: finish a map, and the app re-reads the database and recalculates, with no buttons and
no restart. Personal bests and day streaks are computed automatically too.

## Install

1. Download `osu-coach-*-setup.exe` from the [releases page](../../releases/latest).
2. Run the installer. Administrator rights are not needed. The installer is not code-signed, so Windows may show
   SmartScreen: “More info” → “Run anyway”. That is normal for an open-source project.
3. Install [tosu](https://github.com/tosuapp/tosu/releases) — live mode does not work without it.
4. Start osu! Coach and go through the short onboarding (you can skip it).

If osu! runs as administrator, tosu must run as administrator too, otherwise Windows will not let them talk.

**Requirements:** osu! **stable** on Windows and tosu. lazer is not supported and not promised: it has a different
data layout and a different way of exposing game state.

### osu! API keys (optional)

Live mode, breakdowns, progress and local map suggestions work without keys. Keys are needed for the osu! profile
and for online map search.

1. Open https://osu.ppy.sh/home/account/edit#oauth and create an OAuth client. The callback URL can stay empty; if
   the form requires a value, put `http://localhost`. The app does not sign in to your account.
2. In the app: **Settings → osu! account**, paste the client id and the client secret, then press “save keys”.

Keys are stored only on your computer, in `%APPDATA%\osu-coach\data\settings.json`. They never reach the repository
or the internet: only requests to the official osu! API leave your machine.

## Diagnostics

If something is broken, you do not need screenshots of chat: the app has **Settings → Local data → export profile**.
It is a JSON with settings (without the API secret), scan results, profile, sessions and archive. The file is
created manually and you choose where; attach it to an issue.

## FAQ

**tosu is off although the game is running.**
Check the port in Settings (24050 by default) and start tosu **after** osu!. If osu! runs as administrator, tosu
needs the same.

**Accuracy in the app does not match osu!.**
The app counts from scores.db, not from the results screen. If the score is not written yet, press “rescan” in
Settings. A fresh play is also picked up from tosu while the database is still behind.

**Why is there no pp on some maps.**
On unranked, loved and graveyard maps pp is not computed, so the app honestly says “not counted” instead of
inventing a number.

**Antivirus complains about the installer.**
The build is not signed with a certificate (that costs money), so SmartScreen may warn. The source is open and the
release is built from this repository with `npm run dist`.

**Where is my data.**
Settings, scans and sessions live in `%APPDATA%\osu-coach\data`. Uninstalling the app does not touch them.

**Can I use it with lazer.**
No. It needs osu! stable: the app reads `osu!.db`, `scores.db` and `collection.db` in its format.

## Privacy

- Local data is read from the osu! folder and never leaves your machine.
- Network requests go only to `osu.ppy.sh` (profile and map search) and `osu.direct` (map downloads).
- No telemetry, accounts or cloud.

## Build from source

Node.js 22+ and Windows.

```bash
npm install
npm run dev      # development
npm run check    # types, linter, format
npm run dist     # installer in release/
```

`.env` is optional. If you want to keep keys in a file, copy `.env.example` to `.env`.

## Structure

- `src/main` — Electron main: reading osu!, tosu, osu! API, map downloads, watching scores.db.
- `src/preload` — IPC bridge.
- `src/renderer` — React interface.
- `build` — icons and installer assets.

## License

MIT. Fork it, send PRs.
