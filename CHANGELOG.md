# Changelog

## [Unreleased]

### Breaking

- The assessment now follows the released OWASP AISVS 1.01 (12 controls, 44
  sub-controls, 213 requirements) instead of an earlier 14-control draft. Results
  are not comparable with assessments made before this change.
- Assessment files saved with the draft are refused on import. Targets and action
  plans saved with the draft are archived on the device and no longer applied;
  the Targets and Action Plans pages offer to download or delete the archive.
- Question names are now `req_<chapter>_<section>_<requirement>` (for example
  `req_9_2_11`).

### Added

- Official requirement IDs (`C9.2.11`) and levels on every question, plus the
  Portuguese text of all 213 requirements.
- `AISVS Version` stamp in saved assessment files and the AI analysis prompt.
- Imported assessment files are validated: files stamped for another AISVS version or
  larger than 1 MB are refused, and only known keys with valid answers are kept.
- `scripts/sync-aisvs-catalog.mjs` to regenerate the catalog from an upstream AISVS release.
- Screenshots of the application in the README (`docs/screenshots/`).

- SDSD contribution workflow, project principles, reusable feature-spec templates,
  and Markdown/spell checks for SDSD documentation.

### Fixed

- Update `glob` to 15.0.20 (override `^15.0.5`), `ws` to 8.23.4 and `js-yaml` to 3.15.3 and
  4.3.3, which covers Dependabot alerts #131, #132, #133, #134, #136 and #137. `glob` 15 needs
  Node 20 or 22+.
- The English results page showed the Portuguese words "requisitos" (level cards) and
  "Controle" (heatmap header); both are now translated.
- README described a gauge chart and on-page radar charts that the results page does not
  show; it now lists the charts that exist (radar charts are part of the PDF export).
- The Provider, API Key and Model labels on the AI settings page were dark gray on the dark
  card (about 2.2:1 contrast); they now use the lighter gray of the rest of the page (about
  7.5:1). The README screenshot of that page was recaptured.

### Changed

- Remove the OWASP branding: the OWASP logo and text logo (navbar, footer, README), "© … OWASP
  Foundation", "Made with ❤️ by the OWASP Community", the OWASP Slack link and the README
  lines that gave OWASP the copyright and the modernization credit. The license badge now
  points at this repository, the home badge and subtitle say "AI Security Verification
  Standard", and the footer and README credit the questionnaire under CC BY-SA 4.0.
  "OWASP AISVS" still names the standard that is assessed. `LICENSE` is unchanged; the README
  no longer states a copyright holder (see `LICENSE`). Deleted `public/logo.png` and
  `public/Footer.png`; README screenshots recaptured. Spec:
  `specs/2026-12-25-remove-org-branding/`.
- Write SDSD specifications, templates, skills, and agent profiles in English.
