# Contributing to Laruin Clinic Management System

Thank you for helping build Laruin in the open. This project is public so a
community can grow around it: anyone may propose a change, fix a module, or
add a new feature. To keep that workable, we follow a strict
**one feature / one fix per pull request** rule.

## The golden rules

1. **One PR = one feature or one fix, in one module.** If your change touches
   the inventory module, it must not also change patients, payment, or the
   dashboard. Separate changes get separate PRs. This is what lets each PR be
   reviewed and merged on its own, and lets someone later change only the
   inventory part without conflicting with anything else.
2. **PRs are merged serially, one at a time.** Maintainers merge in order.
   Before your PR is merged, rebase it on the latest `main`:
   `git fetch origin && git rebase origin/main`. If a conflict appears, it
   should only ever be in the two shared one-line files (`modules/index.js`,
   `public/index.html`) — resolve by keeping both lines.
3. **Tests must pass.** Run `npm test` locally; CI runs the same on every PR.
   New logic in a module's `logic.js` needs tests in `test/<module>.test.js`.
4. **Stay inside your module's boundaries.** See `docs/MODULES.md`:
   own your collections, keep routes under `/api/<your-resource>`, pure logic
   in `logic.js`, self-contained `view.js`. Core changes (`core/`,
   `server.js`, `public/js/core.js`, `public/styles.css`) are always their
   own PR, never mixed with feature work.
5. **No real patient data, ever, in code, seeds, tests, issues or PRs.**
   Sample data only, clearly labelled. No secrets, keys or passwords.

## Branch naming

```
feature/<module>-<short-name>     e.g. feature/inventory-expiry-alert
fix/<module>-<short-name>         e.g. fix/payment-due-rounding
docs/<short-name>                 e.g. docs/module-contract
core/<short-name>                 e.g. core/sqlite-store
```

## Workflow

1. Fork the repository (or branch, if you have write access).
2. Create your branch from the latest `main`, named as above.
3. Make your change inside one module folder. Adding a module? Follow
   "Adding a new module" in `docs/MODULES.md`.
4. Run the app (`node server.js`, open http://localhost:4173) and `npm test`.
5. Open a PR using the template: say which module, what changed, how you
   tested it. Keep it small and focused.
6. Respond to review, rebase on `main` when asked, and wait for serial merge.

## Module ownership

Each module folder is a boundary (see the table in `README.md` and each
module's own `README.md`). You do not need permission to improve a module —
open a PR — but changes to a module's public surface (its API routes, its
`logic.js` exports, the dashboard contract) must be called out clearly in the
PR description, because other modules may depend on them.

## Reporting bugs / requesting features

Use the issue templates. For a bug, include the module, steps to reproduce,
expected vs actual behaviour, and your Node version. For a feature, describe
the clinic workflow it serves and which module it belongs to (or whether it is
a new module).

## Code style

- Node.js built-ins only for now — no new dependencies without discussion in
  an issue first. Vanilla JS in the browser, no framework/CDN.
- Match the existing style: `'use strict'`, small functions, comments that
  explain *why*.
- Currency is BDT; dates are `YYYY-MM-DD` strings.

By contributing, you agree your contribution is licensed under the MIT
License (see `LICENSE`), and you agree to the `CODE_OF_CONDUCT.md`.
