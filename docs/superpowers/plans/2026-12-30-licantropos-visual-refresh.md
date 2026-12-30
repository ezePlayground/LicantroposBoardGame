# Licántropos visual refresh implementation plan

**Goal** — Present a local illustrated Licántropos preview for design review.

**Architecture** — Use a decorative raster cover and CSS emblems over the existing React screens. Preserve the current markup semantics and behavior.

**Stack** — React, TypeScript, Vite, CSS, Vitest.

**Spec** — [Licántropos visual refresh](../specs/2026-12-30-licantropos-visual-refresh.md)

- [x] Add a failing Spanish release test for visible branding, the document title, and continued focus on the setup heading.
- [x] Update the localized product title, initial HTML, and Home cover markup. Draw a small WebP cover, add edition and round emblems, and adapt the shared palette.
- [x] Verify existing behavior with Vitest and build with Vite. Inspect the rendered home and round screens, checking narrow text reflow, illustration framing, checkbox states, reduced motion, and sticky controls.
- [x] Leave a local Vite server running for review.
