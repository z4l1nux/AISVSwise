import fs from 'fs';
import path from 'path';
import en from '../src/messages/en.json';
import pt from '../src/messages/pt.json';

/**
 * Keeps the OWASP logo and "made by OWASP" wording out of the app and README
 * (specs/2026-12-25-remove-org-branding). "OWASP AISVS" may still name the
 * standard that is assessed, and the questionnaire credit (CC BY-SA 4.0) must stay.
 */
const root = path.resolve(__dirname, '..');
const read = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');

describe('no OWASP branding', () => {
    it('ships neither the OWASP logo nor the OWASP text logo', () => {
        expect(fs.existsSync(path.join(root, 'public/logo.png'))).toBe(false);
        expect(fs.existsSync(path.join(root, 'public/Footer.png'))).toBe(false);
    });

    it('does not reference those images or link to owasp.org from the components', () => {
        const dir = path.join(root, 'src/components');
        const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));
        expect(files.length).toBeGreaterThan(0);
        for (const f of files) {
            const text = read(`src/components/${f}`);
            expect([f, /Footer\.png|logo\.png|owasp\.org|owaspLogoAlt|OWASP Logo/i.test(text)]).toEqual([f, false]);
        }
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
        const readme = read('README.md');
        expect(readme).not.toMatch(/owasp\.org\/assets|Made with|OWASP Community|OWASP community|OWASP Slack|OWASP Foundation/);
        expect(readme).toContain('img.shields.io/github/license/z4l1nux/AISVSwise');
        expect(readme).toMatch(/CC BY-SA 4\.0/);
    });

    it('leaves the Apache license text and its original-author notice alone', () => {
        expect(read('LICENSE')).toMatch(/Copyright 2021 Datacom NZ Ltd\./);
    });
});
