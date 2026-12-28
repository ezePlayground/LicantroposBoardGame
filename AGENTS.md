# Project instructions

Build an original web companion for in-person social deduction games with a guided night phase. Use an original interface, wording, and assets.

## Tech stack

- React, TypeScript, and Vite for a mobile-first web app.
- Plain CSS for styling and Vitest for automated tests.
- Vercel for hosting and deployment. Use the Vercel MCP for Vercel operations.
- Use [ezePlayground/LicantroposBoardGame](https://github.com/ezePlayground/LicantroposBoardGame) for Git version control and source storage.

## Working rules

- Work spec-first. Agree on expected behavior and acceptance criteria before writing product code. Keep approved specs in `docs/superpowers/specs/`.
- Follow the approved spec. Resolve any behavior changes or conflicting requirements in the spec before changing the implementation.
- Do not make assumptions about missing or ambiguous requirements. Ask the user for clarification before making decisions or implementing behavior that depends on the answer.
- Use Superpowers for brainstorming, implementation planning, test-driven development, and verification.
- Follow TDD for behavior changes. Write a failing test, make the smallest change that passes, then refactor and rerun the tests.
- Keep it simple. Implement the current spec and add dependencies or abstractions only when a concrete requirement calls for them.
