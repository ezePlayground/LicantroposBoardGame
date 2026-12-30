# Night Companion

A mobile web companion for a group playing with physical cards. The first release covers the Bézier Games Werewolf and Daybreak sets with Spanish menus and narration. Players select the roles in play, and the companion runs the official night sequence, discussion timer, and voting cue.

## Run locally

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

## Audio and catalog handoff

The original recordings are in `docs/audios/`. The app serves the packaged Spanish clips as static MP3s:

- `public/audio/es/eyes-close.mp3` and `eyes-open.mp3`
- `public/audio/es/warning-60.mp3` and `warning-30.mp3`
- `public/audio/es/count-10.mp3` through `count-1.mp3`
- `public/audio/es/vote.mp3`
- `public/audio/es/role/<cue-id>.mp3` for each role instruction and shared or conditional cue

Count clips should fit within one second so each number finishes before the next cue. For shared or conditional recordings, include which selections activate them and where the action window belongs. Group membership and cue order are defined in `src/roster-data.ts`.

The [release spec](docs/superpowers/specs/2026-12-30-spanish-werewolf-daybreak-release.md) describes the cue order and identifies gaps in the supplied recordings.
