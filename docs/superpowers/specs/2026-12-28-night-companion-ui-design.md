# Night Companion interface audit and design specification

**Status** — Approved for implementation\
**Surface** — Mobile-first web app, covering setup, settings, night, discussion, voting, and audio recovery\
**Primary user** — A participating player who sets up the phone and also plays the round with physical cards\
**Design mode** — Operate

[Open the visual proposal](assets/night-companion-design-proposal.png)

## 1. Current website audit

### Verdict

The local preview passes the basic interaction walkthrough. It uses recognizable controls and already establishes a dark, low-distraction palette. Its visual hierarchy needs work before the same interface can handle a full roster and be operated quickly at the table. Production coverage is still blocked by roster and audio gaps in the [round specification](2026-12-27-werewolf-companion-design.md).

| Dimension | Score | Evidence |
| --- | --- | --- |
| Accessibility | 3/4 | Labeled native controls, visible keyboard focus, and focused screen headings. The observed audio recovery message and button use different action labels. |
| Performance | 3/4 | Production build reports 50.16 kB gzip JavaScript and 1.22 kB gzip CSS. The three preview WAVs total about 953 kB on disk. No field performance measurement was taken. |
| Theming | 3/4 | Shared dark and accent tokens cover most controls. Canvas color has several definitions across CSS and browser chrome. |
| Responsive design | 3/4 | The tested preview screens fit 320 CSS px at normal scale. The tested Start bar sits well above the lower edge on a short roster. Combined narrow width and 200% CSS zoom caused overflow. |
| Implementation integrity | 2/4 | The role row and phase screen are recognizable, but the setup and active round place the main action at different heights. The Impeccable detector returned no flags on the initial Home screen. |
| **Total** | **14/20** | **Good** within the tested preview scope. |

### Findings

| ID | Severity | Finding and impact | Proposed response |
| --- | --- | --- | --- |
| A1 | P1 · Release gap | [src/main.tsx](../../../src/main.tsx) mounts one set and one role from [src/roster-data.ts](../../../src/roster-data.ts). [src/preview-cues.ts](../../../src/preview-cues.ts) shares three Spanish clips across both UI languages and skips absent cues. English narration, full roster, ambience and timed voting cues cannot be verified with this build. | Keep the preview disclosure accurate. Use the product spec and complete assets for production acceptance. |
| A2 | P2 · Responsive | The sticky footer in [src/styles.css](../../../src/styles.css#L68) follows short content. At 320 × 640, its bottom was about 457 px in English and 479 px in Spanish with one role. Start moves with roster height. | Use a consistent action area at the bottom of the usable viewport. |
| A3 | P2 · Responsive | At 320 px with document CSS zoom set to 200%, Home's scroll width was 383 px. The action row keeps its minimum button width while also laying out the status text. A separate 640 px test at the same CSS zoom fit. | Stack actions when space runs out and allow labels to wrap. Verify actual browser zoom during implementation. |
| A4 | P2 · Recovery | Aborting the opening WAV produced “Audio could not play. Return home to try again.” The only visible action was “Stop” in [src/RoundView.tsx](../../../src/RoundView.tsx#L17). The user must infer that Stop returns Home. | Label the recovery action “Return Home” and offer the existing return path. |
| A5 | P2 · Hierarchy | [src/Home.tsx](../../../src/Home.tsx#L15) gives the product title first visual priority and inserts the preview notice above the role list at almost the same emphasis as the task. The one-set preview provides limited evidence for navigating a full catalog. | Lead with “Choose roles,” group by physical edition, and show selection state in the edition headers and Start area. |
| A6 | P3 · Theming | [src/styles.css](../../../src/styles.css#L1) assigns the canvas twice. [index.html](../../../index.html#L6) repeats the value for browser chrome. | Define one canvas token and keep browser theme metadata in sync with it. |

### Verification record

- Impeccable captured Home at 390 × 844 and 1440 × 900. Local Chrome also exercised English and Spanish at 320 × 640 with emulated touch. The role row measured 48 px and the sampled buttons 44 px tall.
- Keyboard Tab reached Configuration and the checkbox with a visible 2 px outline. Space toggled the checkbox, Tab reached Start, and changing screens moved focus to the heading.
- The browser walkthrough covered language switching, both timing controls, starting, pausing and continuing, frozen discussion time, voting, returning home, stopping, and selection reset on refresh. Voting was reached using an accelerated browser clock after observing the real night-to-discussion transition. A separate run blocked the opening WAV and recovered Home with the selection retained.
- The browser received all three Spanish preview audio files successfully during the primary walkthrough, with no uncaught page errors. Audio was muted in the test browser. Timing and media requests were observed. Audible output, physical devices, assistive technology, full roster layout, and a hosted deployment remain unverified.
- `npm test` passed all 17 tests and `npm run build` passed.

## 2. Design proposal

Retain the dark, low-glare setting and warm accent. Use a single system sans-serif and make each screen lead with the job the player is doing. During a round, the center of the screen carries the current phase, role when applicable, and remaining time. A consistent bottom action area lets a participant pause or resume with a short glance.

The visual proposal uses the existing preview role and recordings as its content. The layouts below define the other states and full-roster behavior.

### Screen layouts and behavior

| Screen or state | Layout and content | Actions |
| --- | --- | --- |
| Home · no selection | Compact wordmark and Settings in the header. “Choose roles” is the only page heading. Show the preview disclosure when applicable, then editions. Show “Select at least one role to start” in the action area. | Settings and edition/role controls. Start stays visible and disabled. |
| Home · selection | Keep the same layout. Checked rows use a checkmark, accent border, and tinted background. Edition headings show the number selected in that edition when nonzero. The bottom count reports unique roles. | Start enables immediately after the first role is selected and disables when the last is cleared. |
| Settings | Back in the header. Show one Discussion duration row and one Action duration row with labeled native selects. Include the Language row when language switching is available. | Change settings inline. Back returns to Home. No Save step. |
| Night · opening | Small wordmark in the header. Center “Night phase” and the existing listening instruction. The timer area has reserved space where height allows. | Stop at inline start, Pause at inline end. |
| Night · role cue | Keep the heading. Show the current role when available. During narration, the clock area stays quiet. During the action window, show the countdown below the role. Shared cue steps without a subject keep the existing listening instruction. | Stop and Pause stay in place. |
| Discussion | Center “Discussion” and the large tabular countdown. Use the same controls as Night. | Stop and Pause. Existing audio warnings and voting transition run on their current schedule. |
| Paused | Preserve the phase, current role if available, and frozen time. Display “Paused” next to the timing context. Change the label on the same primary button. | Stop and Continue. Focus stays on the triggering button. |
| Voting | Center “Time to vote” and “Vote together at the table.” Place a single primary action in the bottom area. | Return Home. The screen stays until chosen. |
| Audio failure | Replace active cue or countdown content with a clear failure message and preserve the phase heading for context. Announce the message once. | Return Home uses the current Stop handler and retains setup values. |

### Edition groups and selection

- Show a disclosure heading for every physical edition in the catalog order. Each heading is full width and includes the edition name, optional selected-in-edition count, and an expansion indicator. Use native disclosure semantics or an equivalent button with accurate expanded state.
- Open the first edition on a fresh visit. Other editions start collapsed. Allow multiple open editions and keep their open state when returning from Settings, Stop, voting, or error recovery within the same page session.
- Inside an open edition, show full-row native checkbox labels. Preserve the catalog order and show a role wherever the physical edition includes it. Checking a duplicate updates all appearances. Edition counts reflect each edition's membership. The bottom count and round cues use unique role IDs.
- Interpret “complete roster on Home” in the round spec as all editions present with their roles available inline through the disclosures. The approved disclosure default applies on a fresh visit. Full roster content remains governed by the round spec.

### Layout and visual tokens

| Element | Specification |
| --- | --- |
| Canvas and surfaces | Canvas `#141920`, raised controls `#1D252E`, checked row `#342D25`. Use flat fills and thin separators. |
| Text and outlines | Primary text `#F4F0E8`, secondary text `#BDC7D2`, decorative dividers `#384553`, control borders `#718195`. |
| Actions and feedback | Accent `#F4CC84` with ink `#222019`, error text `#FFB5A7`, focus ring `#9BD7FF`. Example contrast pairs are 15.53:1 primary text on canvas, 9.04:1 secondary text on surface, 10.72:1 ink on accent, and 3.89:1 control border on surface. |
| Typography | Use the operating system's sans-serif. Wordmark 19 px, main heading 32 px with 1.15 line height, body 16 px with 1.5 line height, supporting text 14 px, role in play 22 px. Use tabular numerals. Target 56–76 px for the night clock and 64–92 px for the discussion clock using fluid sizing. |
| Rhythm | Use 4, 8, 12, 16, 20, 24, and 32 px spacing. Use 8 px corners for controls. Use 1 px separators and a 2 px focus ring with sufficient clearance. |
| Header and content | At 390 px, use 20 px side gutters and an approximately 80 px header. At 320 px, use 16 px gutters and allow the header to wrap. Cap the centered shell's usable content width at 704 px. With at least 640 px of usable content, edition roles may use two columns in row reading order. Settings and the active phase remain single-column. |
| Action area | Anchor to the bottom of an ordinary-height viewport when content is short. Keep it available during longer role-list scrolls and honor bottom safe-area inset. Reserve space so no final row or focused control hides under it. At constrained heights, allow the area to flow after content. At constrained widths, stack text and actions in DOM order. |
| Controls and states | Interactive rows and primary buttons are at least 48 px tall. Other controls target 44 × 44 px. Secondary buttons are outlined. Use visible pressed, focus, checked and disabled states. Pair color changes with native state, text, or checkmarks. |
| Decoration and motion | Use a small original crescent in the Home wordmark as shown. Keep it decorative. Set the rest of the interface in type and simple rules. State changes can be instant. Any optional color fades should take at most 150 ms and have an instant reduced-motion path. |

### Proposed localized copy

| Purpose | English | Spanish |
| --- | --- | --- |
| Settings entry | Settings | Ajustes |
| Setup helper | Select the roles in play at your table. | Selecciona los roles que se usan en la partida. |
| Preview label | Audio preview | Prueba de audio |
| Preview detail | Three cues play in Spanish. Other cues and the discussion timer are silent. | Tres indicaciones se reproducen en español. Las demás indicaciones y el temporizador del debate no tienen sonido. |
| Edition count | 1 selected / {n} selected | 1 seleccionado / {n} seleccionados |
| Action duration | Action duration | Tiempo de acción |
| Audio error | Audio could not play. Return home to try again. | No se pudo reproducir el audio. Vuelve al inicio para intentarlo otra vez. |
| Error action | Return Home | Volver al inicio |

Use the existing bilingual strings for the remaining controls, phases, and instructions. Keep the names of roles and editions in the catalog. Update the document language with the selected locale and allow for multi-line Spanish labels.

## 3. Implementation acceptance criteria

| ID | Acceptance criteria |
| --- | --- |
| UI-01 | In fresh sessions at 320, 390, 768, and 1440 CSS px, verify Home in both languages. Settings and Start are visible and clearly labeled. Start is disabled without selections. Short rosters position Start in the bottom action area at ordinary viewport heights. |
| UI-02 | With a multi-edition fixture, every edition is discoverable. Toggling a shared role updates all copies, increments the global count once, and permits only the applicable wake cues. Verify a selection in a collapsed edition also counts toward Start. |
| UI-03 | Settings shows a discussion duration of 1–15 whole minutes and one action duration of 1–15 whole seconds for all waking roles. Defaults are 5 minutes and 10 seconds. Each setting applies independently to the next round and follows the existing same-page and reload rules. |
| UI-04 | The round UI distinguishes speaking, action window, discussion, paused, voting, and audio failure. Hide the clock while narration precedes a night action window. Freeze it when paused. Resume without restarting the action window or discussion. No role name carries into Discussion or Voting. |
| UI-05 | Stop, voting completion, and audio-error recovery return to Home and retain setup. Voting stays visible until Return Home. On a forced audio failure, show the localized alert and a matching Return Home action. |
| UI-06 | Test keyboard-only setup through voting, native checkbox and disclosure activation, visible focus, and screen-heading focus on context changes. Verify exposed checkbox, expanded, and disabled states with a screen reader. Announce phase/paused/error changes without a live announcement each second. |
| UI-07 | At 320 CSS px and at 200% browser zoom in a normal desktop window, screens reflow without horizontal page scrolling. Also stress-test long Spanish role names, short viewports, landscape, and large text. The action area must never cover focused controls. Validate target sizes, contrast, and reduced motion in the rendered UI. |
| UI-08 | Verify the preview notice describes actual audio behavior. With the complete production catalog and media, separately verify edition membership, cue ordering, spoken language, ambience, warnings, countdown, and voting against the round specification. |
| UI-09 | Keep the current React, TypeScript, Vite, plain CSS and Vitest stack. Start with failing tests for changed behavior. Review rendered sizes and the complete state matrix before approval, then run the tests and production build. Compare the built screens with the visual proposal. |

### Release dependencies
- The product spec documents the original Bonus Pack 3 roster and leaves the remaining Bonus Pack 4 membership and special shared or conditional cue mapping open. Those need resolution where they affect the full catalog and playback.
- Production needs the remaining original English and Spanish recordings and night ambience. The approved timing for a one-minute discussion uses the eyes-open cue as the only opening announcement. The 30-second warning and final countdown still apply.
