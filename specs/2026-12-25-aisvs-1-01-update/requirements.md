# Requirements — Update to OWASP AISVS 1.01

## Background

The latest released OWASP AISVS is **1.01** (GitHub release `v1.01`, tag
`3ae3af4`). It contains 12 chapters, 44 sections, and 213 active chapter
requirements. AISVSwise was not based on any released version: it implemented a
pre-1.0 draft with 14 controls, 97 sub-controls, and 454 questions, with
different IDs and wording. Upgrading is therefore a rebase of the question bank
onto the released standard, not a diff of 1.0 to 1.01.

| | Previous AISVSwise (pre-1.0 draft) | AISVS 1.01 |
| --- | --- | --- |
| Controls (chapters) | 14 | 12 |
| Sub-controls (sections) | 97 | 44 |
| Requirements (questions) | 454 | 213 |
| Requirement IDs | `[1.1.1]`, question `q_c01_1_1_1` | `C1.1.1`, question `req_1_1_1` |

Removed from the product because the released standard does not contain them:
Privacy (old C12) and Human Oversight (old C14) as chapters, and the old
sections that were merged, renamed, or dropped. Appendix C of AISVS 1.01 (AI
coding agents, 69 requirements) is out of scope; see the roadmap.

## Scope

### In scope

- Replace the question bank with the 213 AISVS 1.01 requirements, with their
  official IDs, section names, and Levels 1–3.
- Provide Portuguese text for every chapter, section, and requirement.
- Generate the English catalog from the upstream Markdown with a reproducible
  script, so the next AISVS release can be adopted the same way.
- Keep scoring, levels, results, targets, gap analysis, action plans, export, and
  AI analysis working on the new structure.
- Handle data created for the draft safely (see Data and decisions).
- Update product copy, specs, README, and changelog that state "14 controls" or
  "97 sub-controls".

### Out of scope

- AISVS Appendix A (glossary), B (controls inventory), and C (AI coding agents).
- Mapping old draft answers, targets, or plans onto new requirements.
- Supporting more than one AISVS version in the same build.
- Changing the answer scale, score formulas, or maturity bands.
- Restoring `npm run lint` (tracked separately in the roadmap).

## Functional requirements

- [ ] The assessment shows 12 controls, 44 sub-controls, and 213 requirements,
      each labelled with its official ID (for example `[C9.2.11]`) and level.
- [ ] Every requirement, section, and chapter has an English and a Portuguese
      text; the language switch changes all of them.
- [ ] Level 1/2/3 counts are 57/110/46 and drive the existing level compliance and
      heatmap views.
- [ ] `C10.2.6` (removed upstream) is not shown.
- [ ] Results, PDF export, gap analysis, targets, action plans, and the AI
      analysis prompt use the 12 controls and name AISVS 1.01.
- [ ] Assessment files saved by AISVSwise carry `"AISVS Version": "1.01"`.
- [ ] Importing an assessment saved with the draft is refused with a clear message
      in the current language; nothing is partially loaded.
- [ ] Targets and action plans saved with the draft are archived, not applied to
      different sub-controls and not deleted. The user is told and can download or
      permanently delete the archive.
- [ ] `public/aisvs-test-result.json` is a valid 1.01 sample report.

## Data and decisions

- Affected data: assessment JSON (import/export and `sessionStorage`), targets
  and action plans (`localStorage`), sample report in `public/`.
- Question names change from `q_c01_1_1_1` to `req_1_1_1`. The new scheme can
  never match a draft key, so old answers cannot be silently loaded against the
  wrong requirement. See `specs/adr/0001-rebase-question-bank-on-aisvs-1-01.md`.
- Page names (`Control 1` … `Control 12`) and panel names (`C1.1 <title>`) keep
  their format because navigation, charts, and the practice catalog use them.
- Score formulas are unchanged: sub-control score = mean answer × 3, control =
  mean of its sub-controls, overall = mean of controls, level compliance counts
  answers ≥ 0.5. Results are not comparable with draft-based results because the
  question bank differs; this is expected and documented.

## Non-functional requirements

- Security and privacy: no new network access, storage location, or telemetry.
  Draft data stays on the device. The sync script reads local Markdown only.
- Accessibility and localization: the legacy notice uses `role="status"` and
  native buttons; every new string exists in `en.json` and `pt.json`.
- Maintainability: one source of truth for the catalog; survey, calculator,
  practice catalog, and navigation derive from it.

## Failure modes

- **Failure:** The user imports a report saved with the draft.
    - **Expected behavior:** The file is refused with an explanation; the current
      assessment is unchanged.
    - **Recovery:** Run a new assessment; the draft report remains on disk.
- **Failure:** A tab opened before the upgrade still holds draft answers in
  `sessionStorage`.
    - **Expected behavior:** Draft answers are dropped on load; current answers and
      metadata are kept.
    - **Recovery:** None needed.
- **Failure:** Targets or plans from the draft exist in `localStorage`.
    - **Expected behavior:** They are archived under `*_legacy_draft` keys and a
      notice appears on the Targets and Action Plans pages.
    - **Recovery:** Download the archive, recreate what is still needed, delete the
      archive.
- **Failure:** `localStorage` cannot be written while archiving.
    - **Expected behavior:** Stored data is treated as empty and left untouched, so
      nothing is lost or misapplied.
    - **Recovery:** Free storage and reload.
- **Failure:** Upstream Markdown has an unrecognized requirement row.
    - **Expected behavior:** The sync script stops with the file and line.
    - **Recovery:** Adjust the script for the new format.
