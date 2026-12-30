# Spanish Werewolf and Daybreak implementation

Follow the [release spec](../specs/2026-12-30-spanish-werewolf-daybreak-release.md) using the existing React, TypeScript, Vite, and Vitest setup.

1. Test that a reverse-order selection produces the official sequence, and cover a shared call with expansion wolves, Dream Wolf signals, copied-role follow-ups, and passive selections. Replace the preview roster with the complete fixed order and conditional cues.
2. Test that playback finishes the opening, observes the action window, and finishes the closing before advancing. Cover dawn cues as well as regular actions through the existing round controller.
3. Test the release entry point with English browser preferences and confirm the app stays in Spanish. Connect the release roster and packaged cue manifest. Verify a static audio file exists for each possible cue.
4. Transcribe and inspect the supplied takes, cut countdown numbers and clean excerpts, and synthesize missing or incomplete Spanish cues locally. Run the full test suite and production build.
