# QA Checklist — Update to OWASP AISVS 1.01

Run in a browser with `npm run dev` (port 3600), in English and Portuguese.

- [ ] Assessment: 12 control buttons; each page lists its sections and
      requirements with `[C#.#.#]` IDs and `Level: N` (`Nível: N` in Portuguese).
- [ ] Assessment: every section shows a header (`C1.1 …`) in English and
      Portuguese, and only the current section is expanded as you move through them.
- [ ] Assessment: next/previous sub-control and next-control buttons work; the
      last sub-control of Control 12 goes to the results page.
- [ ] Assessment: save, reload the saved file with "Load previous results", and
      confirm answers return; the saved JSON contains `"AISVS Version": "1.01"`.
- [ ] Import: a file from the previous build (keys like `q_c01_1_1_1`) shows the
      refusal message in the current language and does not change the assessment.
- [ ] Import: a file stamped `"AISVS Version": "1.02"` and a file over 1 MB are
      refused with their own messages; a file with an answer such as `99` loads
      without that answer (no NaN or score above 3 on the results page).
- [ ] `/test-results` fills every requirement and shows results for 12 controls.
- [ ] Results: radar and bar charts, heatmap (L1/L2/L3), sub-control table, PDF
      export, and comparison with a second 1.01 file.
- [ ] Targets and Action Plans: all 44 sub-controls selectable; creating and
      editing work.
- [ ] Legacy data: with targets and action plans stored in `localStorage` by the
      previous build (no version marker key), both pages show the notice; download
      produces JSON; delete asks for confirmation and removes the notice.
- [ ] AI analysis prompt mentions AISVS 1.01 and 12 controls (inspect with a local
      Ollama or by reading `llmPrompt.ts`).
- [ ] Keyboard navigation and focus order of the notice buttons.
- [ ] English and Portuguese read naturally; a Portuguese-speaking reviewer has
      checked the 213 requirement texts (see plan slice 5).
- [ ] Existing assessment, results, targets, and plans flows show no regressions.
