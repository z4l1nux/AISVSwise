import fs from 'fs';
import path from 'path';
import en from '../src/messages/en.json';
import pt from '../src/messages/pt.json';

/**
 * Keeps the OWASP logo and "made by OWASP" wording out of the app and README
 * (specs/2026-12-25-remove-org-branding). "OWASP AISVS" may still name the
 * standard that is assessed, and the questionnaire credit (CC BY-SA 4.0) must stay.
 *
 * Every path below is a literal on purpose: no value reaches path.join().
 */
const readme = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8');
const license = fs.readFileSync(path.join(__dirname, '..', 'LICENSE'), 'utf8');
const components: Record<string, string> = {
    'footer.tsx': fs.readFileSync(path.join(__dirname, '..', 'src', 'components', 'footer.tsx'), 'utf8'),
    'navbar.tsx': fs.readFileSync(path.join(__dirname, '..', 'src', 'components', 'navbar.tsx'), 'utf8'),
    'layout.tsx': fs.readFileSync(path.join(__dirname, '..', 'src', 'components', 'layout.tsx'), 'utf8'),
};

describe('no OWASP branding', () => {
    it('ships neither the OWASP logo nor the OWASP text logo', () => {
        expect(fs.existsSync(path.join(__dirname, '..', 'public', 'logo.png'))).toBe(false);
        expect(fs.existsSync(path.join(__dirname, '..', 'public', 'Footer.png'))).toBe(false);
    });

    it.each(Object.keys(components))('%s does not reference those images or link to owasp.org', name => {
        expect(components[name]).not.toMatch(/Footer\.png|logo\.png|owasp\.org|owaspLogoAlt|OWASP Logo/i);
    });

    it.each([['en', en], ['pt', pt]] as const)('footer text in %s credits only the standard', (_locale, messages) => {
        expect(Object.keys(messages.footer).sort()).toEqual(['copyright', 'modelAttribution']);
        expect(messages.footer.copyright).toBe('© 2026 AISVSwise');
        expect(messages.footer.modelAttribution).toMatch(/OWASP AISVS/);
        expect(messages.footer.modelAttribution).toMatch(/CC BY-SA 4\.0/);
        expect(JSON.stringify(messages.footer)).not.toMatch(/Foundation|Fundação|Community|Comunidade|❤/);
    });

    it.each([['en', en], ['pt', pt]] as const)('subtitle, badge and description in %s do not start with OWASP', (_locale, messages) => {
        expect(messages.home.subtitle).not.toMatch(/OWASP/);
        expect(messages.home.badge).not.toMatch(/OWASP/);
        expect(messages.meta.description).not.toMatch(/^(OWASP|Ferramenta OWASP)/);
        expect(Object.keys(messages.a11y)).not.toContain('owaspLogoAlt');
    });

    it('keeps the README free of the logo, the community line, the Slack link and the OWASP copyright', () => {
        expect(readme).not.toMatch(/owasp\.org\/assets|Made with|OWASP Community|OWASP community|OWASP Slack|OWASP Foundation/);
        expect(readme).toContain('img.shields.io/github/license/z4l1nux/AISVSwise');
        expect(readme).toMatch(/CC BY-SA 4\.0/);
    });

    it('leaves the Apache license text and its original-author notice alone', () => {
        expect(license).toMatch(/Copyright 2021 Datacom NZ Ltd\./);
    });
});
