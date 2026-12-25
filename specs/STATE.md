# SDSD State

## Current focus

Update AISVSwise to OWASP AISVS 1.01 (`specs/2026-12-25-aisvs-1-01-update/`).
The earlier SDSD adoption work is complete.

## Decisions

- `specs/` records the product constitution and feature specifications.
- Semgrep, Vet, and TruffleHog continue to run through their existing workflows.
- Local pre-commit contains basic file-hygiene checks only.
- The question bank is the released AISVS 1.01, not the earlier 14-control
  draft; draft data is refused or archived, never mapped
  (`specs/adr/0001-rebase-question-bank-on-aisvs-1-01.md`).
- No new feature backlog has been approved; the roadmap records the known lint
  follow-up.

## Next step

A Portuguese-speaking reviewer should read the 213 translated requirements
(plan slice 5). For the next non-trivial product change, create a dated folder
from `specs/_feature/` before implementation.
