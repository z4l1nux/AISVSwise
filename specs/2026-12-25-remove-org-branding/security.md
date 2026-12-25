# Security — Remove OWASP branding

## Boundaries and entry points

- None added. Static text, two deleted image files and one deleted outbound link
  (the OWASP home page).

## Risks

- [x] Misleading provenance: the change removes the implication that OWASP
      publishes this app. The standard's credit is factual and required by CC BY-SA 4.0.
- [x] Broken references: a test fails if the deleted images or the OWASP home-page link
      return.

## Security requirements

- [x] No new dependency, script or workflow; no data persisted or transmitted.
- [ ] Confirm the existing security checks on the PR; do not add duplicate scanners.
