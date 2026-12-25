# Roadmap

## Implemented foundation

- [x] Assessment across the 12 controls, 44 subcontrols, and 213 requirements of AISVS 1.01
      (rebased from a pre-1.0 draft; see `specs/adr/0001-rebase-question-bank-on-aisvs-1-01.md`).
- [x] Results, comparison, export, targets, and action plans.
- [x] English and Portuguese interface and optional AI-provider analysis.
- [x] PR checks for Semgrep, Vet, TruffleHog, typecheck, and documentation.

## Approved next steps

- [ ] Restore `npm run lint` by declaring/configuring `eslint-plugin-prettier`
      or removing the incompatible reference.
- [ ] Prioritize new features through dated specs; no other product deliverables
      have been approved for this roadmap yet.

## Candidate follow-ups (not approved)

- Assess AISVS Appendix C (AI coding agents), which is outside the chapter
  questionnaire today.
- Adopt the next AISVS release (`1.02-dev` exists upstream) with
  `scripts/sync-aisvs-catalog.mjs`.
