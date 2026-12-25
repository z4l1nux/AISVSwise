# Requirements — Remove OWASP branding from the app and README

## Background

This repository is not part of the OWASP organization, but the app and README
presented it as an OWASP product: the OWASP logo in the navbar, footer and at
the top of the README, "© 2026 AISVS - OWASP Foundation", "Made with ❤️ by the
OWASP Community", "Copyright 2021-2026 OWASP Foundation." and "Modernization,
redesign, and AI integration by the OWASP community" in the README, an OWASP
Slack support link, and a license badge pointing at a repository of another organization.

## Scope

### In scope

- Remove the OWASP wasp logo (`public/logo.png`, navbar) and the OWASP text logo
  (`public/Footer.png`, footer); delete both files and their `a11y` alt-text keys.
- Footer text: `© 2026 AISVSwise` and a one-line credit for the standard;
  remove "OWASP Foundation" and "Made with ❤️ by the OWASP Community" (EN, PT).
- Home badge and subtitle: `OWASP AI Security Verification Standard (Tool)` →
  `AI Security Verification Standard (Tool)`; meta description
  `OWASP AISVS Assessment Tool` → `AISVS Assessment Tool` (EN, PT).
- README: remove the logo, the "Made with" line, the OWASP Slack and OWASP
  Foundation links, the "Copyright … OWASP Foundation" line and the "by the OWASP
  community" credit; point the license badge at this repository.
- Recapture the README screenshots so they no longer show the OWASP logo.
- A test that keeps the branding out.

### Out of scope

- **Names of the standard.** "OWASP AISVS" stays where it names the standard
  being assessed (descriptions, the AI prompt, legacy-file messages, keywords,
  the link to the standard, the sync script's upstream URL). This is accurate and
  does not claim OWASP made this app.
- **`LICENSE`.** It carries only the Apache boilerplate with
  the original-author copyright notice; it is not changed.
- Creating a replacement logo (the navbar shows the `AISVSwise` text).
- Choosing a copyright holder for the README. The removed line contradicted
  `LICENSE`; the README now defers to `LICENSE`.

## Functional requirements

- [x] No OWASP logo or text logo in the navbar, footer or README; both image files
      deleted.
- [x] No "OWASP Foundation", "OWASP Community" or "OWASP Slack" text in the app or
      README, in English and Portuguese.
- [x] The footer and README credit the standard under CC BY-SA 4.0.
- [x] "OWASP AISVS" still names the standard where it is assessed.
- [x] README screenshots show no OWASP logo.

## Data and decisions

- Affected data: none (static text and two deleted image files).
- **Credit for the standard stays.** AISVS is licensed CC BY-SA 4.0 (`OWASP/AISVS`,
  `LICENSE.md`), which requires attribution; the footer and README say the
  questionnaire is based on OWASP AISVS under that license and say nothing about
  who made the app. The footer credit has no link to the OWASP website.
- The README's copyright line is removed rather than rewritten, because the
  correct holder is the owner's decision.
