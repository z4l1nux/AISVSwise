# 0001 — Rebase the question bank on OWASP AISVS 1.01

- Status: Accepted
- Date: 2026-12-25
- Feature spec: `specs/2026-12-25-aisvs-1-01-update/`

## Context

AISVSwise implemented a pre-1.0 AISVS draft: 14 controls, 97 sub-controls, and
454 questions identified as `q_c01_1_1_1`. The published standard (1.0, and 1.01
as the latest release) has 12 chapters, 44 sections, and 213 requirements with
different IDs, wording, and levels. The draft never became a release, so there is
no official mapping from it to 1.0 or 1.01.

`specs/principles.md` says not to change the meaning of AISVS questions, levels,
or calculations without validating compatibility with existing data and reports.
Moving to the released standard changes the meaning of every question, so the
compatibility validation has to decide what happens to existing data.

## Decision

1. The question bank is exactly the active chapter requirements of the latest
   released AISVS. This change adopts 1.01. The English catalog is generated from
   the upstream Markdown by `scripts/sync-aisvs-catalog.mjs` and committed; the
   Portuguese catalog is maintained by hand next to it.
2. Survey, calculator, navigation, practice catalog, targets, and plans derive
   from that one catalog.
3. Question names become `req_<chapter>_<section>_<requirement>`. They never
   match a draft name (`q_c..`), so old answers cannot be loaded against a
   different requirement.
4. Draft data is not migrated:
    - Assessment files from the draft are refused on import with an explanation.
    - Targets and action plans from the draft are archived in `localStorage`
      (`*_legacy_draft`), never applied to 1.01 sub-controls, and the user can
      download or permanently delete them.
5. Saved assessment files carry `"AISVS Version"` so future releases can detect
   what a file answers.
6. Scoring formulas, the answer scale, and maturity bands are unchanged.

## Alternatives considered

- **Keep the draft and add 1.01 as a second question bank.** Preserves old reports
  but doubles the catalog, navigation, translations, and test surface, and keeps
  presenting a non-standard questionnaire as AISVS. Rejected.
- **Map draft questions to 1.01 requirements.** The two sets are not aligned: 454
  questions versus 213, chapters removed, many wordings changed. A mapping would
  be a judgment call per question and would produce scores that look comparable
  but are not. Rejected.
- **Reuse the draft question names for 1.01.** Draft files would load silently
  into different requirements. Rejected.
- **Delete draft targets and plans.** Simplest, but loses user-authored work
  without notice. Rejected in favor of archive plus notice.

## Consequences

- Existing users cannot compare new results with draft-based reports and must
  recreate targets and plans they still need. The notice and the refusal message
  state this.
- Results are not comparable across the change; maturity percentages will move
  because the question bank is different.
- Adopting a future release is a repeatable procedure: run the sync script,
  translate the new or changed requirements, and review the diff. Requirement
  IDs are stable within the 1.x line, so question names can stay stable; a
  release that renumbers requirements needs its own migration decision.
- Appendix C (AI coding agents) is not assessed; it is tracked in the roadmap.
- Question names (`req_<c>_<s>_<r>`) do not carry the version. Saved files carry
  an `AISVS Version` stamp, and an import stamped for another version is refused,
  so a later release that reuses an ID with a different meaning is not scored as
  1.01. The `localStorage` marker for targets and plans only separates data from
  the draft; the release that renumbers sub-controls must also compare it with
  `AISVS_VERSION`.
- Imported files are untrusted. Import keeps only known keys with values on the
  answer scale, which also bounds what the results page can compute.
