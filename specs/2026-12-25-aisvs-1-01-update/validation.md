# Validation — Update to OWASP AISVS 1.01

## Definition of Done

- [x] Typecheck: `npm run typecheck`.
- [x] Tests: `npm test -- --runInBand` — 13 suites, 192 tests pass. The tests for
      the review fixes were checked by mutation: undoing each fix makes them fail.
- [x] Build: `npm run build` (Next.js 16.4.6, Turbopack).
- [x] Smoke test of the production build: `/`, `/assessment`, `/results`,
      `/targets`, `/action-plans`, `/about`, `/test-results`, their `/pt`
      variants, and `/aisvs-test-result.json` return HTTP 200; the home page
      renders the 12-control text in both languages.
- [x] Markdown lint passes for the changed Markdown.
- [x] CSpell passes for the changed Markdown.
- [x] Catalog counts reproduce the AISVS 1.01 release notes (213 active
      requirements, 57 Level 1 = 51 in 1.0 + 4 new + 2 promoted, `C10.2.6` removed).
- [x] Independent code and security reviews were run on the change; their
      findings (archive overwrite on failed archiving, unvalidated import values,
      ignored version stamp, stale AI analysis, English panel titles, catalog in
      every bundle) were fixed and covered by tests.
- [ ] Existing Semgrep, Vet, and TruffleHog workflows pass on the PR.
- [ ] Documentation checks pass on the PR.
- [ ] A person reviews `QA_CHECKLIST.md` in a browser (not done in this session:
      no browser was driven; only the production server was smoke-tested over
      HTTP and the survey was loaded into a SurveyJS `Model` in Jest).
- [ ] A Portuguese-speaking reviewer reads the 213 translated requirements.

Local commands:

```bash
npm run typecheck
npm test -- --runInBand
npm run build
npx --yes markdownlint-cli --config .github/workflows/config/markdownlint.jsonc README.md CHANGELOG.md "specs/**/*.md"
npx cspell --config .github/workflows/config/cspell.json README.md CHANGELOG.md "specs/**/*.md"
```

## Source verification

- Upstream: `OWASP/AISVS` tag `v1.01` (commit `3ae3af45`), `1.01/en/0x10-C*.md`.
- Generation: `node scripts/sync-aisvs-catalog.mjs <upstream>/1.01/en 1.01` prints
  `12 chapters, 44 sections, 213 active requirements` and skips only `C10.2.6`.
  An independent parser produced an identical requirement list.
- Portuguese: requirement texts were translated in four parallel batches and
  validated automatically for key parity, the `Verifique que` prefix, absence of
  markup, and preservation of every number, cross-reference (for example
  `C9.2.3`), camelCase identifier, and acronym of the English text. Spot checks
  were made on requirements whose meaning changed in 1.01 (`C10.2.7`, `C9.2.1`,
  `C7.1.3`, `C11.3.5`, `C9.2.11`, `C10.4.19`, `C9.5.7`). Human review is still
  required (see above).

## Known limitations

- Results are not comparable with assessments made on the draft.
- Appendix C of AISVS 1.01 is not assessed.
- `npm run lint` remains blocked by the missing `eslint-plugin-prettier`
  (tracked in the roadmap); it was not run.
- The sync script has no test of its own; its output is checked by the catalog
  tests and by regenerating against the upstream tag (byte-identical output was
  confirmed again after its last change).
- Unused SAMM-era survey files under `surveys/surveypages` and `surveys/surveypanels`
  were already dead code before this change and were left alone.
