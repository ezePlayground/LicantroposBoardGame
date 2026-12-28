# Werewolf Night Companion Implementation Plan

> **For agentic workers:** Use **superpowers:executing-plans** or **superpowers:subagent-driven-development** to execute this plan task by task. Read the spec and `AGENTS.md` first. Use **superpowers:test-driven-development** for each behavior change and **superpowers:verification-before-completion** for release checks.

**Goal** — Build and deploy an English and Spanish mobile web companion that guides a group playing with physical cards from role selection through voting.

**Architecture** — A static React app renders Home, Configuration, the active round, and Voting in a single page. React holds the current settings in memory. A small TypeScript round engine owns the cue sequence and timers, with a separate browser audio adapter for playing the supplied recordings.

**Tech stack** — React, TypeScript, Vite, plain CSS, Vitest, and Vercel. Use npm and its lockfile. Use native browser audio and timer APIs. Manage Vercel through the Vercel MCP.

**Spec** — [Werewolf night companion](../specs/2026-12-27-werewolf-companion-design.md)

**Source repository** — [ezePlayground/LicantroposBoardGame](https://github.com/ezePlayground/LicantroposBoardGame) on GitHub, used for Git version control and source storage.

## Constraints and dependencies

- Keep the app client-side. React state and a single round engine cover the required flows. The release needs no server, database, router, or persistent storage.
- Use an original interface and the separately supplied recordings. Keep the reference video outside the public build and out of commits.
- On a fresh load, all roles are disabled. Discussion is 1–15 whole minutes with a 5-minute default. Each waking role gets 1–15 seconds with a 10-second default. Stop and Return Home keep the current selections and timing settings. Page refresh restores defaults.
- Draw from the publisher sources linked in the spec. Verify the original Bonus Pack 3 and 4 memberships and the roster and cue order for the Ravensburger-exclusive sets. Confirm shared and conditional steps, their timing, and any cross-edition combinations the source material leaves unclear. Use test fixtures to develop the core while these inputs are pending.
- Obtain the supplied English and Spanish recordings and night ambience before validating the full release. Confirm whether a 1-minute round should play the 1-minute warning immediately alongside the opening discussion announcement. Confirm the deployment team and project before linking or publishing.

## File structure

```text
index.html
package.json
package-lock.json
tsconfig.json
vite.config.ts
.gitignore
src/
  main.tsx             Mount React and import the stylesheet
  App.tsx              Own session settings and choose the visible screen
  styles.css           Mobile-first layout, controls, focus and state styling
  Home.tsx             Set groups, role toggles, Configuration and Start
  Configuration.tsx    Language and duration controls
  RoundView.tsx        Night, discussion, paused and voting screens
  settings.ts          Defaults and validation for session settings
  messages.ts          English and Spanish UI strings and locale selection
  roster.ts            Catalog types, shared role identity and night cue selection
  roster-data.ts       Verified set membership and edition-specific cue steps
  round.ts             Round phases, pause/resume and timer transitions
  audio.ts             Browser media playback and cancellation
  cues.ts              Localized recording manifest
  *.test.ts(x)         Colocated Vitest tests
public/
  audio/
    ambience/
    en/
    es/
docs/superpowers/
  specs/
  plans/
```

Keep the verified roster in one module until it needs splitting by publisher. Keep test fixtures out of the production catalog and audio manifest. Add the stylesheet and media directories only when their first consumers exist.

## Review focus

- A role repeated across sets updates every toggle and does not duplicate a cue. A role that never wakes still counts toward enabling Start.
- A canceled audio completion or timer callback cannot advance a stopped or restarted round.
- Pausing a role recording, action window, or countdown preserves its position, including near a warning threshold.
- A supported regional browser locale resolves to English or Spanish. Switching languages keeps the role selection and timings for that page session.
- Real browser media failures leave the user in control and never silently advance past an unheard role instruction.

## Implementation tasks

For each behavior task, write the named test first, observe it fail for the intended reason, implement the smallest passing change, then refactor with the test green. Run the targeted Vitest file before the full suite. Commit each passing slice by path and push the implementation branch to the specified GitHub repository.

### 1. Scaffold the app and the Home selection flow

**Files** — Vite scaffold, `package.json`, `.gitignore`, `src/main.tsx`, `src/App.tsx`, `src/Home.tsx`, `src/roster.ts`, and `src/App.test.tsx`.

**Interfaces** — `App({ catalog }: { catalog: Catalog })` takes an injectable catalog. A catalog contains sets with role IDs and roles with one stable ID, localized names, and a flag for night actions. Home receives the selected IDs and toggle callback from App.

- [ ] Check the local Git state and the specified GitHub repository before scaffolding. If GitHub has existing history, base the implementation branch on that history and carry over the local project instructions and specs. If GitHub is empty, initialize Git in the workspace if needed and set the specified repository as the remote. Ignore the reference video before staging files.
- [ ] Scaffold the React TypeScript Vite project without overwriting project instructions or docs. Configure `npm test` to run `vitest run`, `npm run typecheck` to run the TypeScript project checks, and the Vite `dev`, `build`, and `preview` scripts. Use Vitest with a DOM test environment for screen tests.
- [ ] Write and run failing tests for blank initial selection, disabled Start, and a fixture role shown in two groups. Toggle it from either group and assert both entries match, another role stays unchanged, and Start enables. Select a passive role alone and assert Start also enables.
- [ ] Implement the controlled Home screen with labeled native controls. Run `npm test -- src/App.test.tsx`, `npm run typecheck`, and `npm run build`. Expect passing tests and a production bundle.

### 2. Add Configuration and localization

**Files** — `src/Configuration.tsx`, `src/settings.ts`, `src/messages.ts`, `src/App.tsx`, `src/settings.test.ts`, and `src/App.test.tsx`.

**Interfaces** — `Language = 'en' | 'es'`. `getInitialLanguage(preferred: string): Language`. `Settings` stores `discussionMinutes` and action time overrides keyed by role ID. Resolve an absent action-time override to 10 seconds.

- [ ] Write and run failing tests for 5-minute and 10-second defaults, valid endpoints of both ranges, and rejection of blank, fractional, or out-of-range inputs before they update effective settings. Verify a passive role has no action-time control and editing one role leaves other settings intact.
- [ ] Write and run failing screen tests for `es-AR`, `en-GB`, an unsupported locale, manual language switching, and a fresh mount restoring defaults.
- [ ] Implement the settings panel, validation, English and Spanish dictionaries, and document language selection. Keep settings and selected roles in App state. Run `npm test -- src/settings.test.ts src/App.test.tsx` and expect a pass.

### 3. Build the night sequence and discussion timers

**Files** — `src/roster.ts`, `src/round.ts`, `src/roster.test.ts`, and `src/round.test.ts`.

**Interfaces** — `buildNightSteps(catalog: Catalog, selectedRoleIds: ReadonlySet<string>): NightStep[]` resolves ordered cue steps for a verified compatible selection. Each step identifies its recording and the role supplying its action time. `createRound(audio: RoundAudio, onChange: (state: RoundSnapshot) => void): RoundController` exposes `start(config)`, `pause()`, `resume()`, and `stop()`. The config contains ordered steps, settings, and language. The snapshot reports night, discussion or voting, paused state, and remaining time when applicable. `RoundAudio` exposes `playCue(key, language): Promise<void>`, `startAmbience()`, `stopAmbience()`, `pause()`, `resume()`, and `stopAll()`. Use a fake implementation in these tests.

- [ ] Write and run failing tests proving cue steps follow catalog order even when toggles are clicked out of order. Cover shared roles, disabled roles and passive roles. Use synthetic data for shared and conditional steps until their release behavior is confirmed.
- [ ] Write and run failing fake-clock round tests. Assert the close-eyes cue finishes first, a role's action clock starts only when its recording ends, and the open-eyes cue starts with the full discussion timer after the last action. Cover the passive-only path and ambience stopping at discussion.
- [ ] Add failing tests for warnings at 60 and 30 seconds, spoken 10 through 1 at one-second intervals, and one voting cue at zero. Test pause and resume during a cue, an action window, and a discussion warning. Test Stop during each phase and confirm late events cannot change a newly started round.
- [ ] Implement the sequence and timers with a monotonic deadline and saved remaining time when paused. Invalidate callbacks on Stop. Run `npm test -- src/roster.test.ts src/round.test.ts` and expect a pass.

### 4. Connect browser audio and round screens

**Files** — `src/audio.ts`, `src/cues.ts`, `src/RoundView.tsx`, `src/App.tsx`, `src/styles.css`, `src/audio.test.ts`, and `src/App.test.tsx`.

**Interfaces** — `createBrowserAudio(manifest: CueManifest): RoundAudio` resolves localized cues and uses separate media paths for narration and ambience. RoundView takes the round snapshot and control callbacks. App owns the engine for the active round and disposes of it when returning Home.

- [ ] Write and run failing adapter tests with fake media elements for cue completion, pausing without losing the play position, resuming, media rejection, and canceling stale completion callbacks. Test that a failed role cue does not spend the player's action window or move to the next role.
- [ ] Write and run failing UI tests from Start through Pause, Continue, and Stop, then through a separate run to Voting. Assert the Voting screen stays until Return Home and that both ways back preserve current settings. Assert the app uses the selected language for controls and audio requests.
- [ ] Wire playback to the Start gesture. Use one active narration channel and one ambience channel. Surface media errors in the selected language and keep Stop available. Implement the original responsive layout, including visible keyboard focus and clear selection and timer states.
- [ ] Run `npm test -- src/audio.test.ts src/App.test.tsx` and `npm run build`. Expect the tests to pass and the bundled app to load with its intended asset paths.

### 5. Verify and integrate the release catalog and recordings

**Files** — `src/roster-data.ts`, `src/roster.test.ts`, `src/cues.ts`, a colocated manifest test, and `public/audio/`.

- [ ] Resolve the catalog issues in the spec before filling the affected groups. Record the primary source for each set and wake-order profile. Resolve any remaining shared or conditional cue mapping with the user and record those decisions in the spec before implementing them.
- [ ] Write and run failing release-data checks for the confirmed set groups, missing or duplicate IDs, unresolved cue steps, repeat roles, and passive roles. Check that every reachable spoken cue in each language has a corresponding supplied file, including the opening and closing phase prompts, both warnings, all ten countdown numbers, and voting.
- [ ] Populate the verified role metadata and recording manifest, copy in the supplied originals, and switch the default application entry point to the verified catalog. Check that test fixtures and the reference video are absent from `dist/`.
- [ ] Run `npm test`, `npm run typecheck`, and `npm run build`. The complete catalog and asset checks must pass for a production release.

### 6. Validate in browsers after implementation

- [ ] Serve the production build with `npm run preview`. Run the primary flow in desktop Chromium and mobile Safari where available. Check a narrow viewport, real touch or tap interactions, keyboard focus, and browser console and network errors.
- [ ] Play a round in English and one in Spanish using the actual assets. Confirm ambience, phase prompts, role order, action windows, the 1-minute and 30-second warnings, the spoken count from 10 to 1, and the voting cue. Verify audibility and timing on a device with sound enabled.
- [ ] Pause during an active recording, an action window, and near a discussion warning. Continue from the same position. Stop during night and discussion, then confirm no stale audio plays. Confirm Return Home preserves the settings and browser refresh restores defaults.
- [ ] Record the tested browser and device, the flow results, and any checks that could not be run. Fix regressions with a failing Vitest test where practical, then repeat the affected browser checks.

### 7. Deploy and verify with the Vercel MCP

- [ ] Use the Vercel MCP to verify the intended team and project and confirm the project is linked to `ezePlayground/LicantroposBoardGame`. If a linked project must be created, use the MCP Git integration. Verify the Vite preset, `npm run build`, and `dist` output. [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)
- [ ] Push the tested implementation branch to GitHub. Use the Vercel MCP to locate and inspect the Git-backed preview for that revision, creating it through the MCP if needed. Smoke-test its URL over HTTPS, including both languages' recordings, Start, Stop, and the voting transition. [Vercel Git deployments](https://vercel.com/docs/git)
- [ ] Release the validated source through the linked Vercel project. Use the MCP to promote a tested deployment when the project supports that workflow. If the Git integration owns production deployment, land the validated source on the configured production branch and use the MCP to verify the resulting deployment and revision.
- [ ] Confirm production readiness through the Vercel MCP and verify the live URL on desktop and mobile. Report the GitHub revision, live URL, deployment status, browser checks, and any remaining validation gaps.

## Spec coverage

| Acceptance criteria | Tasks |
| --- | --- |
| AC-01, AC-02, AC-15 | 1 and 5 |
| AC-03, AC-04, AC-14 | 2 |
| AC-05 | 1 and 4 |
| AC-06, AC-07, AC-08, AC-09, AC-10, AC-19 | 3 and 4, with final recordings in 5 |
| AC-11, AC-12, AC-13 | 3 and 4, with final recordings in 5 |
| AC-16 | 2 and 4 |
| AC-17, AC-18 | 2, 4, and 5 |

Task 6 exercises the integrated acceptance criteria in browsers. Task 7 repeats the critical checks on the hosted build.
