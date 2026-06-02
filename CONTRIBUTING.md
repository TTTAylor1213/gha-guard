# Contributing to gha-guard

Thank you for your interest in contributing! gha-guard is a GitHub Actions
security auditor for open-source maintainers, and we welcome contributions
of all kinds — new rules, bug fixes, documentation, and tests.

## Development setup

### Prerequisites

- [Node.js](https://nodejs.org/) >= 20
- [pnpm](https://pnpm.io/) >= 9

### Getting started

```bash
git clone https://github.com/TTTAylor1213/gha-guard.git
cd gha-guard
pnpm install
pnpm build
pnpm test
```

### Available commands

| Command | Description |
|---------|-------------|
| `pnpm dev -- scan .` | Run CLI in development mode |
| `pnpm build` | Build production output |
| `pnpm test` | Run tests once |
| `pnpm test:watch` | Run tests in watch mode |
| `pnpm lint` | Run ESLint |
| `pnpm format` | Format code with Prettier |

## Adding a new security rule

1. Create a new file in `src/rules/` (e.g. `myNewRule.ts`).
2. Implement the `Rule` interface from `src/scanner/types.ts`:

```ts
import type { Rule } from "../scanner/types.js";

export const myNewRule: Rule = {
  id: "GHA007",
  name: "My New Rule",
  description: "Detects ...",
  severity: "medium",
  check(context) {
    // Return Finding[] — empty array if no issues found.
    return [];
  },
};
```

3. Register the rule in `src/rules/index.ts` by adding it to the `rules` array.
4. Add tests in `tests/rules.test.ts`.
5. Add documentation in `docs/rules.md`.

### Rule design guidelines

- Each rule checks **one** specific security concern.
- Return an **empty array** (not null/undefined) when no issues are found.
- Prefer **precise detections** over broad patterns — avoid false positives.
- Include a **helpful recommendation** that tells the user exactly what to fix.
- If possible, report an accurate **line number** in the finding.

## Testing

- Use **vitest** for all tests.
- Test fixtures go in `tests/fixtures/vulnerable/` and `tests/fixtures/secure/`.
- Every rule must have at least one positive test (finding produced) and one
  negative test (no finding on safe input).
- The secure fixture must not produce any high-severity findings.

```bash
pnpm test              # Run all tests
pnpm test:watch        # Watch mode
```

## Pull request checklist

- [ ] Tests pass (`pnpm test`)
- [ ] Lint passes (`pnpm lint`)
- [ ] Build succeeds (`pnpm build`)
- [ ] New rules include tests and docs
- [ ] No unrelated changes included

## Code of Conduct

This project follows the [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md).
