# Security — Update to OWASP AISVS 1.01

## Boundaries and entry points

- Imported assessment JSON (`InputFile`, saved in `sessionStorage`).
- `sessionStorage` and `localStorage` contents from earlier builds.
- `scripts/sync-aisvs-catalog.mjs`, which reads upstream Markdown on a
  maintainer's machine.
- Bundled catalog text rendered by SurveyJS.
- AI prompt text sent to a user-configured provider (unchanged flow).

## Risks

- [x] Invalid or tampered input — an imported file is limited to 1 MB, parsed in a
      `try` block, and classified by key shape and version stamp. It is refused if
      it is from the draft, is stamped for another AISVS version, or has no
      assessment keys. Accepted files are rewritten by `sanitizeReport`: only
      `req_*` keys whose value is 0, 0.25, 0.5, 1, or null, the three project
      fields (length-limited), the version stamp, and a well-formed AI analysis
      (four string fields, nothing else) are kept. Unknown keys and out-of-range
      values (which would give NaN or scores above 3) are dropped. Exceeding
      browser storage is reported to the user.
- [x] Silent data corruption — draft answers and sub-control IDs are never mapped
      onto 1.01; new question names cannot collide with draft names.
- [x] Data loss — draft targets and plans are archived, not deleted; deletion is
      explicit and confirmed. If archiving fails, or an archive already exists
      and would be overwritten, loaders return empty data and savers throw
      instead of writing, so the original stays untouched. Covered by tests for
      the failed-archive and existing-archive cases.
- [x] Stale draft state — `sessionStorage` left by a tab that stayed open across
      the upgrade is purged: draft answers, the AI analysis written for them, and
      a saved position on Control 13 or 14.
- [x] XSS or untrusted content — catalog text is static, comes from the repository,
      and goes through the same SurveyJS rendering as before (no markdown or HTML
      handler is registered). A test fails if the catalog contains `< > { } \`
      or control characters, and the sync script stops on them. The archive
      download is a `Blob` built from `JSON.stringify`; nothing is injected as
      HTML.
- [x] Exposure of local data or API keys — no keys are read, logged, or exported;
      archive keys are plain assessment planning data.
- [x] External request or abuse — none added. The sync script performs no network
      requests and executes no upstream code; it parses text and validates its
      version argument.
- [x] Supply chain — no dependency was added or changed.
- [x] Privacy, localization, or authorization regression — every new string exists
      in both languages; no new data leaves the device.

## Security requirements

- [x] Validate data at boundaries and handle failures explicitly (import,
      storage failures, version mismatch).
- [x] Sanitize content before rendering (unchanged; the LLM output path was not
      touched).
- [x] Do not persist or transmit data beyond the scope in `requirements.md`.
- [ ] Confirm the existing Semgrep, Vet, and TruffleHog checks on the PR; do not add
      duplicate scanners.

## Untrusted upstream content

The upstream AISVS Markdown is third-party text. The sync script only extracts
table rows with a fixed pattern, strips emphasis and backticks, and writes JSON.
The generated JSON is committed and reviewed in the PR diff; it is not fetched at
build or run time. The script also refuses text with `<`, `>`, `{`, `}`, or a
backslash so a future sync cannot introduce markup without a person looking at it.

## Known residual risks

- The version marker for targets and plans only proves the data is newer than the
  draft. A release that renumbers sub-controls must also compare it with
  `AISVS_VERSION` (noted in `standardVersion.ts` and the ADR).
- The legacy archive may contain free-text notes and plan owners. It stays in
  `localStorage` until the user deletes it; the notice is shown while it exists.
- The AES key that protects saved LLM provider keys is stored in `localStorage`
  next to the ciphertext (existing behavior, not changed here).
