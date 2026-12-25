# Plan — Update to OWASP AISVS 1.01

## Slice 1: Catalog and survey [AFK]

1. Add `scripts/sync-aisvs-catalog.mjs` and generate
   `src/features/assessment/surveys/aisvs/aisvs-1.01.json` from the upstream
   `v1.01` tag; confirm 12 chapters, 44 sections, 213 requirements.
2. Add the Portuguese catalog `aisvs-1.01.pt.json` (titles written by hand,
   requirement texts translated in four parallel batches and validated for key
   parity and preserved numbers, cross-references, and identifiers).
3. Add `catalog.ts` and `buildSurvey.ts`; make `totalsurvey.ts` use them and
   delete the 14 page files, 97 panel files, `translations-pt.ts`, and the unused
   `question_desc.ts`.
4. Derive `practiceCatalog.ts` and the navigation and page order from the
   catalog; accept the Portuguese `Nível:` label in the level parser.

## Slice 2: Compatibility with draft data [AFK]

1. Add `compat.ts`: draft detection, version stamp, and purge of draft answers in
   `sessionStorage`.
2. Refuse draft files in `InputFile`; stamp `AISVS Version` on both exports;
   count only current answers on the results page.
3. Add `standardVersion.ts`: archive targets and plans that predate 1.01 before any
   read or write, and `LegacyDataNotice` on the Targets and Action Plans pages.

## Slice 3: Copy, samples, documentation [AFK]

1. Update `en.json`/`pt.json` (12 controls, new labels, notice and import messages).
2. Update the LLM prompt (version and chapter list) and regenerate
   `public/aisvs-test-result.json`.
3. Update mission, roadmap, state, README, changelog, and add the ADR.

## Slice 4: Tests [AFK]

1. Update tests that encoded 14/97 and the old names.
2. Add tests for the catalog (counts, release-note changes, EN/PT parity),
   `buildSurvey`, compatibility helpers, the targets/plans archive, and the two
   user-facing flows.

## Slice 5: Review [HITL]

1. A Portuguese-speaking reviewer reads the 213 translated requirements, in
   particular C9, C10, and C11 (technical wording changed in 1.01).
2. Confirm the decision to drop draft-based reports instead of mapping them.
3. Review `QA_CHECKLIST.md` in a browser in both languages.
