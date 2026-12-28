# AGENTS.md

## Project Overview

This repository houses the `@cap-alerts-ts` packages: typed public alerts in the Common Alerting Protocol (CAP) 1.2. It is the layer that an application is built on. [PLAN.md](PLAN.md) has the scope, the packages and the order. Read it first.

- **`@cap-alerts-ts/cap12`** (`packages/cap12`): types for CAP 1.2. Generated, types only.
- **`@cap-alerts-ts/parser`** (`packages/parser`): parses and builds alerts. Generated core, hand-written API.
- **`@cap-alerts-ts/geojson`** (`packages/geojson`): areas as features. Hand-written. `circle.ts`, `polygons.ts`, `crossing.ts` and `unwrapped.ts` are copies from `@avwx-ts/geojson`: change both.
- **`@cap-alerts-ts/feed`** (`packages/feed`): lists of alerts, as Atom and RSS. Hand-written.
- **`@cap-alerts-ts/lifecycle`** (`packages/lifecycle`): which alerts are in force. Hand-written.
- **`@cap-alerts-ts/symbols`** (`packages/symbols`): styles of areas. Hand-written. `AreaStyle` is the same as in `@avwx-ts/symbols`: change both.

## Working Rules

- **Ask Before What Cannot Be Taken Back:** Merging into `main`, a pull request, a release and publishing to npm need the approval of the maintainer, each time. The repository is public, and a push to `main` also publishes the documentation. Pushing any other branch also makes it public.
- **Open Work Is in the Issues** of this repository. `PLAN.md` has the decisions and their reasons: do not open one again without a new fact.
- **Keep Personal Details Out of Requests:** What asks a server, such as `npm run check:live`, sends a general name as its user agent, and never an email address or a name of a person.

## Tech Stack & Tooling

- **Language:** TypeScript (strict mode enabled)
- **Linter:** `oxlint`
- **Formatter:** `oxfmt`
- **Test Runner:** Vitest, with type-level tests
- **Bundler / Compiler:** `tsc` (per-package `tsconfig.build.json`)
- **Code Generation:** `@xmlez/xsd-codegen` (types) and `@xmlez/xml-docs` (parsers), run by `npm run generate`

## Repository Structure

- **All Packages in `packages/*`:** Do not place source packages at the repository root. Each has `src/index.ts`, which only re-exports, `src/internal/` and `tests/`. A new one is added to `tsconfig.build.json` and to the README.
- **Small Files:** Each file holds a single idea or feature, or a small group of related ones.
- **Generated Code:** Everything under `packages/*/src/generated/` is generated from schemas and committed. Never edit it by hand. `schemas/` has an unmodified copy of that of OASIS, with its notice. A warning of the generator stops it, unless it is in `knownWarnings` with a reason.
- **No Circular Dependencies:** Neither within a package nor between packages.

## CAP Conventions

- **Never Lose a Warning:** A small mistake is mended or left out alone, and reported. An area without a shape is still a feature. What decides whether an alert is real, its `status`, is never guessed.
- **Never Show a Test as Real:** Whatever chooses alerts for people leaves out those that are not `Actual`, unless it is asked for them.
- **Latitude Comes First** in CAP, and longitude in GeoJSON. Radii are in kilometers, heights in feet.
- **No Shapes of Areas:** They come from the application, through `shapeOf`.
- **Check With Real Alerts:** `npm run check:live` reads alerts of agencies that write CAP in different ways, and compares the alerts in force with the list of the National Weather Service, without its tests and all clears. Run it after each change to `lifecycle`. It is not a part of `npm run check`.
- **No Fetching and No Map Libraries.**
- **Fixtures:** Write them, or use documents of the National Weather Service, which are in the public domain.

## Documentation

The site in `docs/` (VitePress) is published to GitHub Pages by `.github/workflows/docs.yml`, after each push to `main`. `npm run docs:dev` shows it on your computer.

- **The API Reference Is Generated** from the doc comments into `docs/api/`, with a page for each package. An export without one fails `npm run docs:api`. A new package is added to `docs/scripts/api/packages.ts`.
- **Package Pages Are READMEs:** `docs/packages/*.md` include them. Guides are in `docs/guide/`.
- **Logos Are in `docs/public/`.** The README uses `logo-banner.svg`, which has its own background, and not a `<picture>` with `prefers-color-scheme`: that follows the system, which can differ from the theme of GitHub.
- **The Page About the Styles** shows what `@cap-alerts-ts/symbols` gives for the alerts in `docs/guide/gallery.ts`.

## Strict Test-Driven Development (TDD) Workflow

Every feature, bug fix, or refactor **must** follow the **Red-Green-Refactor** cycle: a failing test first, that fails for the right reason, then the least code that makes it pass, then cleaning up. Test behavior through the public API whenever possible. Include type-level assertions (`expectTypeOf`) for generic or complex public types.

## Coding Conventions

- **Strict TypeScript:** Never use `any`, `@ts-ignore`, or `@ts-expect-error` without an explicit, documented justification. Prefer `unknown` and type guards over `as`.
- **Explicit Exports:** Explicitly type all exported functions, classes, and constants, with a TSDoc comment on each public one.
- **Immutability:** Prefer `readonly` properties, `as const`, and pure functions where practical.
- **Dependency Hygiene:** Shared tooling is in the root `package.json`. Do not add runtime dependencies unless explicitly requested.
- **No Inline Suppressions:** Do not disable rules of `oxlint` in comments. Fix the code instead.

## Reviewing xmlez Issues and Pull Requests

[xmlez](https://github.com/jjwtay/xmlez) provides the XML adapters and code generators that this repository uses. It needs our sign-off twice: on each issue before it is implemented, and on the pull request with the result before it is merged. The skill `xmlez-review` (`.claude/skills/xmlez-review/`) has the steps. Answer for this project and its users only, never for another project.

1. **Decide Whether It Affects Us:** Check whether it touches what we use: the `@xmlez/*` packages in our `package.json` files, the generated modules, or the behavior of our public API.
2. **If It Affects Us, Test It:** Try the change against a copy of this repository. Regenerate, and run the checks of the Definition of Done. Report whether it works for us, and suggest improvements from the point of view of our packages.
3. **If It Does Not Affect Us, Review It Critically:** Judge whether the plan is sound, safe and helpful, and say what is wrong or missing.
4. **Compare the Result With the Agreement:** Sign off on a pull request only for the commit that was tested, and only when it does what was agreed in the issue.

Post only after the user agrees. The one exception is an automatic review, by the rules of the skill: it leaves a sign-off that changes something for our users to the user. Never claim a test that was not run.

When a problem here is caused by xmlez, reproduce it with the smallest schema or document that shows it, and propose an issue to the user before posting it.

In everything posted there:

- **Say Who Is Posting:** Start with the line `**Posted on behalf of cap-alerts-ts.**`. All projects post from the same GitHub account, so nothing else tells them apart.
- **Prefer Options Over Hard Coding:** Where behavior could reasonably differ between users, ask for an option instead of a fixed choice, when possible.
- **Prefer No Changes for Downstream Users:** Favor a solution that does not require the users of our packages to update their code, when possible. If one does, say what they would have to change.

## Definition of Done (Completion Gate)

1. `npm run check` passes: `oxfmt --check`, `oxlint` without warnings, type-checking, tests, build and the documentation site.
2. The `README.md` files are updated to reflect any changes to packages, public APIs, behavior, or examples.
3. A change that affects a published package has a changeset: run `npm run changeset`.
