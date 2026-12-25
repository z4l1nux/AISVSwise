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

- SDSD contribution workflow, project principles, reusable feature-spec templates,
  and Markdown/spell checks for SDSD documentation.

### Changed

- Write SDSD specifications, templates, skills, and agent profiles in English.
