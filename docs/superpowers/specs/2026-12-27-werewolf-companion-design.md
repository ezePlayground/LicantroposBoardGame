# Werewolf night companion

**Status** — Draft. Items under Open questions require clarification before the corresponding behavior can be implemented.

## Goal

Give a group playing with physical cards a web companion that guides the night phase with background audio and spoken role instructions. Players choose the roles in play and configure the discussion timer and the shared action duration. New groups can give players more time, and experienced groups can shorten the wait between cues.

The confirmed stack is React, TypeScript, Vite, plain CSS, Vitest, and Vercel. The companion uses an original interface and narration.

## Roster scope

Cover the full One Night Ultimate line, including Werewolf, Daybreak, Vampire, Alien, Super Villains, and all official One Night Ultimate expansions and bonus packs. The publisher's [One Night catalog](https://beziergames.com/collections/one-night-ultimate-werewolf) and [Bonus Roles product page](https://beziergames.com/collections/all-games/products/one-night-ultimate-bonus-roles) are references for identifying the releases. The Bonus Roles collection combines releases from Bonus Packs 1–4.

Each edition or expansion is a separate group on Home. A role included in multiple sets appears in each of those groups. The roster data needs release membership and wake-order information so groups reflect the physical sets and mixed-set selections play in the agreed order.

Use the publisher's rulebooks for set membership and to distinguish roles with night actions from roles that stay asleep. Use the publisher's combined wake-order chart to sequence the night cues across sets. The combined chart includes shared and conditional steps, so a role can appear in the roster independently of its place in the cue sequence.

- [Werewolf rulebook](https://cdn.shopify.com/s/files/1/0740/4855/files/ONUW_rules-updated_for_BGG.pdf?337=)
- [Daybreak rulebook](https://cdn.shopify.com/s/files/1/0740/4855/files/Daybreak_rules_for_BGG.pdf?338=)
- [Vampire rulebook](https://cdn.shopify.com/s/files/1/0740/4855/files/VAMP_rules.pdf?351=)
- [Alien rulebook](https://cdn.shopify.com/s/files/1/0740/4855/files/ONUA_online_Rules.pdf?358=)
- [Super Villains rulebook](https://cdn.shopify.com/s/files/1/0740/4855/files/ONSV_online_Rules.pdf?356=)
- [Bonus Roles rulebook](https://cdn.shopify.com/s/files/1/0740/4855/files/ONBR_online_rules.pdf?352=)
- [Combined wake-order chart](https://cdn.shopify.com/s/files/1/0740/4855/files/Wake_Order_5.0.pdf?38=)

For the Spanish names printed on Ravensburger cards, see the [Luna Llena rules](https://product-files.ravensburger.cloud/manuals/669119.pdf) and [Prima Luce rules](https://product-files.ravensburger.cloud/manuals/663382.pdf). Ravensburger's [combined wake order for those two sets](https://www.ravensburger.org/spielanleitungen/ecm/Spielanleitungen/22387%20anl%202362055%202.pdf#page=7) is specific to those editions. Apply the rules and wake order for the physical editions being supported.

The first version also covers Ravensburger-exclusive sets listed for its companion app, alongside the Bézier releases. Group them by physical set and use their edition-specific rules for night cues. The [official app listing](https://play.google.com/store/apps/details?id=com.ravensburgerdigital.werwoelfevollmondnacht) identifies the supported releases. The [Epic Battle rulebook](https://www.ravensburger.org/spielanleitungen/ecm/Spielanleitungen/236956_26779_FR.pdf) is a reference for that set.

## Round controls

| State | Controls and behavior |
| --- | --- |
| Home | Show the role list, Configuration, and Start. Disable Start when no roles are enabled. |
| Playing | Show Pause and Stop. Play background audio and narrate the enabled roles during the night. When the night ends, stop the background audio and start the discussion countdown automatically. |
| Paused | Replace Pause with Continue. Keep Stop available. |
| Voting | Show “Time to vote” in the selected language and stay on this screen until a player chooses Return Home. |

## Audio assets

The user will provide the night ambience and the English and Spanish recordings for the phase announcements, role instructions, discussion warnings, final countdown, and voting cue. The companion plays these recordings at the points defined below.

## Reference recording

`video_2026-12-28_12-26-29.mp4` is a reference for the mobile interaction flow. It shows set selection and role toggles near the start, the settings menu at 0:15, and the current cue with round controls at 0:25–0:35. The web companion uses its own interface and the separately provided audio assets.

## Acceptance criteria

### Role selection and configuration

- **AC-01** — Home displays the complete roster for the One Night Ultimate releases in scope, grouped by edition or expansion. Each role appears under every set that includes it, with a control showing whether it is enabled or disabled.
- **AC-02** — Enabling or disabling a role in any set updates every entry for that role. Other roles keep their selections. Selecting the same role across multiple sets does not duplicate its night cues. Disabled roles are skipped.
- **AC-15** — The first time a player opens the companion, all roles are disabled.
- **AC-03** — Configuration has one discussion duration and one action duration for all roles. The discussion duration accepts whole minutes from 1 through 15 and defaults to 5 minutes.
- **AC-04** — Both settings apply to the next round. Each duration can be changed independently.
- **AC-14** — Each night action window uses the same duration after its spoken instructions finish. This setting accepts whole seconds from 1 through 15 and defaults to 10 seconds.
- **AC-16** — After Stop returns to Home, the selected roles and both durations are retained for the next round. Refreshing the page restores all roles to disabled, the discussion duration to 5 minutes, and the shared action duration to 10 seconds.

### Audio, timer, and playback

- **AC-05** — Home always displays Start. Start is enabled only while at least one role is enabled. Pressing the enabled button begins the round, starts background audio, and switches the round controls to Pause and Stop.
- **AC-06** — The companion plays the applicable spoken instructions for enabled roles in the published wake order. After a role's instructions finish, the companion waits for the shared action duration before advancing. Roles that never wake remain selectable and receive no wake cue or action window.
- **AC-07** — Pressing Start begins the night phase. When the final night action window ends, the night ambience stops and the discussion countdown starts automatically from the full configured duration. If the selection has no night actions, that transition follows the opening phase announcement.
- **AC-08** — Pressing Pause pauses all active audio and freezes the active role action window or discussion countdown. Pause changes to Continue.
- **AC-09** — Pressing Continue resumes audio and cue progression from where they stopped, resumes the active role action window or discussion countdown with the same remaining time, and changes Continue back to Pause.
- **AC-10** — Pressing Stop while playing or paused ends the round, cancels any pending cues and active countdown, stops all audio, and returns to Home with Start available.
- **AC-19** — At the start of the night phase, the companion asks everyone to close their eyes in the selected language. The first role's cue waits until that announcement finishes. When the discussion countdown starts, the companion asks everyone to open their eyes in the selected language.

### Countdown warnings and voting

- **AC-11** — During discussion, the companion announces aloud when 1 minute remains and again when 30 seconds remain. For a discussion configured to exactly 1 minute, play only the eyes-open cue at the start, then give the 30-second warning as usual.
- **AC-12** — At 10 seconds remaining, the companion starts an audible countdown, speaking each number from 10 through 1 as that number of seconds remains.
- **AC-13** — When the timer reaches zero, the companion says “Time to vote” aloud in the selected language and displays the voting screen. The screen remains visible until a player selects Return Home. The selected roles, discussion duration, and action times are retained on Home.

### Languages

- **AC-17** — The first version supports English and Spanish for the menus, settings, and round controls, as well as for spoken role instructions, discussion warnings, the final countdown, and the voting cue.
- **AC-18** — On page load, use the browser's preferred language if it is English or Spanish, including regional variants. Use English when the preferred language is unsupported. Players can switch between English and Spanish in the menu. The selected language applies to the interface and spoken cues.

## Original bonus pack references

The Vampire rulebook identifies the original Bonus Packs 1 and 2. The original Bonus Pack 3 lists Body Snatcher, Empath, and Nostradamus as its three playable roles. [Bonus Pack 3 catalog entry](https://boardgamegeek.com/boardgame/228578)

Family Man and Ricochet Rhino are documented as originating in Bonus Pack 4. The exact remaining roles in the original pack need confirmation. [Super Heroes edition notes](https://www.buffalolib.org/sites/default/files/gaming-unplugged/desc/One%20Night%20Ultimate%20Superheroes%20Description.pdf#page=2)

## Open questions

1. **Original bonus packs** — The combined Bonus Roles release verifies the consolidated roster. Confirm the remaining role membership of the original Bonus Pack 4.
2. **Special wake steps** — The combined chart identifies several shared or conditional steps. Confirm how those steps map to the supplied recordings and action windows before finalizing the complete cue sequence.
