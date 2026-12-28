# Night Companion

A mobile web companion for a group playing with physical cards. This preview uses the three Spanish recordings in `docs/audios/` for the opening, the Werewolves' turn, and the end of the night. The recordings are shared across the two interface languages until the English takes are available. The discussion timer and voting screen work while the missing audio cues are silent.

## Run locally

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

## Audio and catalog handoff

Supply the original English and Spanish recordings as separate files. A folder or archive with language, role, and cue names is enough to map them. The app currently resolves MP3 files from these paths:

- `public/audio/ambience/night.mp3`
- `public/audio/{en,es}/eyes-close.mp3` and `eyes-open.mp3`
- `public/audio/{en,es}/warning-60.mp3` and `warning-30.mp3`
- `public/audio/{en,es}/count-10.mp3` through `count-1.mp3`
- `public/audio/{en,es}/vote.mp3`
- `public/audio/{en,es}/role/<cue-id>.mp3` for each role instruction and shared or conditional cue

Count clips should fit within one second so each number finishes before the next cue. For shared or conditional recordings, include which selections activate them and where the action window belongs. Group membership and cue order are defined in `src/roster-data.ts`.

The [spec](docs/superpowers/specs/2026-12-27-werewolf-companion-design.md) defines round behavior. The [implementation plan](docs/superpowers/plans/2026-12-28-werewolf-companion-implementation.md) describes the production checks and Vercel release.
