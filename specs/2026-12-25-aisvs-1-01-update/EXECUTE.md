# EXECUTE — Update to OWASP AISVS 1.01

Read `requirements.md`, `plan.md`, `security.md`, and `validation.md` in this
folder, `../adr/0001-rebase-question-bank-on-aisvs-1-01.md`, and the constitution
in `../`. Implement the slices in order and stop at the `[HITL]` checkpoint.

To adopt a later AISVS release, check out its tag from
`https://github.com/OWASP/AISVS` into an empty directory and run:

```bash
node scripts/sync-aisvs-catalog.mjs <upstream>/<version>/en <version>
```

Then add the Portuguese texts for new or changed requirements, update
`catalog.ts` imports, and review the diff. Do not add scanners; the existing
Semgrep, Vet, and TruffleHog workflows apply.
