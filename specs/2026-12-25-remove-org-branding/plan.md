# Plan — Remove OWASP branding

## Slice 1: Remove the branding [AFK]

1. `git rm public/logo.png public/Footer.png`; drop the logo `<Image>` from
   `navbar.tsx` and `footer.tsx`; remove the two logo alt-text keys under `a11y`.
2. `en.json` / `pt.json`: `footer.copyright`, replace `footer.madeWith` with
   `footer.modelAttribution`, `home.subtitle`, `home.badge`, `meta.description`.
3. `README.md` as listed in `requirements.md`.
4. `__tests__/branding.test.ts`.

## Slice 2: Screenshots [AFK]

1. Rebuild, recapture the ten README screenshots with the same sample data and
   check each one visually.

## Slice 3: Review [HITL]

1. The owner decides whether to keep the one-line credit for the standard and
   whether to add a copyright holder to the README.
