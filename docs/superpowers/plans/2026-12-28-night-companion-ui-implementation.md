# Night Companion UI implementation plan

**Goal** — Deliver the approved mobile design and resolve the preview interface findings.\
**Spec** — [Night Companion interface audit and design specification](../specs/2026-12-28-night-companion-ui-design.md)

1. **Setup and settings.** Use `App.tsx` to keep edition expansion state for the page session. In `Home.tsx`, render the new heading, preview notice, disclosure buttons, and unique role count. In `Configuration.tsx`, retain native selects and add the approved helper. Write failing integration tests in `App.test.tsx` for the initial disclosure state, shared role selection, and return from Settings and a round.
2. **Round presentation and recovery.** In `RoundView.tsx`, keep Pause and Continue on one control. Render phase-specific timing, hide obsolete content after an audio failure, and match the recovery action to the alert. First add failing tests for audio recovery and controls. Use the round engine for cue, pause, and voting state.
3. **Layout and tokens.** Apply the visual system in `styles.css`. Read its canvas token for the theme-color metadata from `main.tsx`. Establish a failing browser check for the action area's position and reflow, then verify short and long content in both languages.
4. **Verification.** Compare Home, Settings, Night, and Discussion in Chrome against the approved board. Exercise paused, voting, recovery, and multi-edition state. Run all tests and the production build. Record the media and catalog dependencies for verifying production playback.

## Verification results

- A2–A6 were addressed by the viewport-aligned action area, wrapping controls, matching audio recovery copy, revised setup hierarchy, and shared canvas token.
- Chromium exercised the built preview and verified the interface in both languages at 320, 390, 768, and 1440 CSS px. Home and Settings also fit at 200% browser zoom. The round walkthrough exercised keyboard and emulated touch input through active night, discussion, pause, voting, and forced audio failure.
- A multi-edition fixture verified shared-role selection, the unique count, long Spanish labels, keyboard focus above the sticky action area, and settings in landscape.
- Vitest passed all 21 tests and the production build succeeded. The one-minute discussion test covers the approved eyes-open-only start and subsequent 30-second warning.
- A1 remains a production release dependency. The build still uses the one-role preview and three Spanish recordings. Production acceptance requires the remaining catalog and cue mapping, narration in both languages, and night ambience. Physical devices, audible output, and assistive technology remain to be verified separately.
