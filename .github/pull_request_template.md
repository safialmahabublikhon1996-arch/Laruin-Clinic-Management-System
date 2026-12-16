<!-- One feature / one fix per PR, in ONE module. See CONTRIBUTING.md. -->

## Module
<!-- e.g. inventory — or "core" / "docs" / "new module: blood-bank" -->

## What changed
<!-- Short description. What clinic workflow does this serve? -->

## Boundaries check
- [ ] This PR touches only one module (plus at most the one-line registry/script entries for a new module)
- [ ] No other module's data is written; routes stay under `/api/<my-resource>`
- [ ] Any change to a public surface (API route, `logic.js` export, dashboard contract) is described above
- [ ] No real patient data, secrets, or keys

## Testing
- [ ] `npm test` passes locally
- [ ] New/changed logic has tests in `test/<module>.test.js`
- [ ] Ran the app (`node server.js`) and checked the affected page manually

## Serial merge
- [ ] Branch is named `feature/<module>-<short-name>` / `fix/<module>-<short-name>`
- [ ] I will rebase on the latest `main` before merge when asked
