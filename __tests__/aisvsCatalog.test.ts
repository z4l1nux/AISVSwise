import fs from 'fs';
import path from 'path';
import { Model } from 'survey-core';
import {
    AISVS_VERSION,
    CHAPTERS,
    REQUIREMENTS,
    SECTIONS,
    isRequirementKey,
    requirementKey,
} from '../src/features/assessment/surveys/aisvs/catalog';
import { classifyReport } from '../src/features/assessment/surveys/aisvs/compat';
import { isLegacyAnswerKey } from '../src/features/assessment/surveys/aisvs/keys';
import en from '../src/features/assessment/surveys/aisvs/aisvs-1.01.json';
import pt from '../src/features/assessment/surveys/aisvs/aisvs-1.01.pt.json';
import { buildSurvey } from '../src/features/assessment/surveys/aisvs/buildSurvey';
import assessmentCalculator, { parseLevel } from '../src/features/assessment/graphs/testCalculator';

const byId = new Map(REQUIREMENTS.map(requirement => [requirement.id, requirement]));

function allQuestions(survey: ReturnType<typeof buildSurvey>) {
    return survey.pages.flatMap(page => page.elements.flatMap(panel => panel.elements));
}

describe('bundled AISVS catalog', () => {
    it('matches the published AISVS 1.01 structure', () => {
        expect(AISVS_VERSION).toBe('1.01');
        expect(CHAPTERS).toHaveLength(12);
        expect(SECTIONS).toHaveLength(44);
        // 213 active chapter requirements per the AISVS 1.01 release notes.
        expect(REQUIREMENTS).toHaveLength(213);
    });

    it('has the level distribution of AISVS 1.01', () => {
        const count = (level: number) => REQUIREMENTS.filter(requirement => requirement.level === level).length;
        expect([count(1), count(2), count(3)]).toEqual([57, 110, 46]);
    });

    it('reflects the changes listed in the AISVS 1.01 release notes', () => {
        // Removed requirement keeps its identifier only as a placeholder upstream.
        expect(byId.has('C10.2.6')).toBe(false);
        // New Level 1 requirements.
        for (const id of ['C10.2.8', 'C10.4.11', 'C10.4.14', 'C10.4.19']) expect(byId.get(id)?.level).toBe(1);
        // Moved from Level 2 to Level 1.
        for (const id of ['C10.2.7', 'C10.3.3']) expect(byId.get(id)?.level).toBe(1);
        // Other additions.
        for (const id of ['C7.1.3', 'C9.2.11', 'C9.3.9', 'C9.5.7', 'C11.1.6', 'C11.3.5']) expect(byId.has(id)).toBe(true);
        expect(byId.get('C10.2.7')?.text).toMatch(/only accept tokens explicitly issued for them/);
    });

    it('declares the version of the bundled catalog', () => {
        expect(AISVS_VERSION).toBe(en.version);
        expect(pt.version).toBe(en.version);
    });

    it('contains plain text only, without markup characters', () => {
        const strings = [
            ...REQUIREMENTS.flatMap(requirement => [requirement.text, requirement.textPt]),
            ...SECTIONS.flatMap(section => [section.title, section.titlePt]),
            ...CHAPTERS.flatMap(chapter => [chapter.title, chapter.titlePt]),
        ];
        expect(strings).toHaveLength(2 * (213 + 44 + 12));
        for (const text of strings) expect(text).not.toMatch(/[<>{}\\`\u0000-\u001f]/);
    });

    it('uses unique, well-formed IDs and survey keys', () => {
        expect(new Set(REQUIREMENTS.map(requirement => requirement.id)).size).toBe(213);
        expect(new Set(REQUIREMENTS.map(requirement => requirement.key)).size).toBe(213);
        expect(SECTIONS.every(section => /^C\d+\.\d+$/.test(section.id))).toBe(true);
        expect(REQUIREMENTS.every(requirement => /^C\d+\.\d+\.\d+$/.test(requirement.id))).toBe(true);
        expect(requirementKey('C10.2.8')).toBe('req_10_2_8');
        expect(REQUIREMENTS.every(requirement => isRequirementKey(requirement.key))).toBe(true);
    });

    it('cannot collide with answer keys from the pre-1.0 draft', () => {
        expect(REQUIREMENTS.some(requirement => isLegacyAnswerKey(requirement.key))).toBe(false);
    });

    it('keeps every requirement, section, and chapter in English and Portuguese', () => {
        for (const requirement of REQUIREMENTS) {
            expect(requirement.text).toMatch(/^Verify that/);
            expect(requirement.textPt).toMatch(/^Verifique que/);
        }
        for (const section of SECTIONS) {
            expect(section.title.trim()).not.toBe('');
            expect(section.titlePt?.trim()).toBeTruthy();
        }
        for (const chapter of CHAPTERS) {
            expect(chapter.title.trim()).not.toBe('');
            expect(chapter.titlePt?.trim()).toBeTruthy();
            expect(chapter.pageName).toBe(`Control ${chapter.number}`);
        }
    });

    it('preserves numbers, cross-references, and identifiers in Portuguese texts', () => {
        const tokens = (text: string) => [
            ...(text.match(/\bC\d+(?:\.\d+)+\b/g) ?? []),
            ...(text.match(/\b[A-Z][A-Za-z]*[a-z][A-Z][A-Za-z]*\b/g) ?? []),
            ...(text.match(/\d+(?:[.,]\d+)?%?/g) ?? []),
        ];
        for (const requirement of REQUIREMENTS) {
            for (const token of tokens(requirement.text)) {
                expect([requirement.id, token, requirement.textPt.includes(token)]).toEqual([requirement.id, token, true]);
            }
        }
    });
});

describe('buildSurvey', () => {
    it('builds one page per chapter, one panel per section, and one question per requirement', () => {
        const survey = buildSurvey('en');
        expect(survey.pages).toHaveLength(12);
        expect(survey.pages.flatMap(page => page.elements)).toHaveLength(44);
        expect(allQuestions(survey)).toHaveLength(213);
    });

    it('keeps question names and structure identical across locales', () => {
        const en = buildSurvey('en');
        const pt = buildSurvey('pt');
        expect(allQuestions(pt).map(question => question.name)).toEqual(allQuestions(en).map(question => question.name));
        expect(pt.pages.map(page => page.name)).toEqual(en.pages.map(page => page.name));
        expect(pt.pages.flatMap(page => page.elements.map(panel => panel.name)))
            .toEqual(en.pages.flatMap(page => page.elements.map(panel => panel.name)));
    });

    it.each(['en', 'pt'])('gives every panel a title and an expanded state in %s', locale => {
        const panels = buildSurvey(locale).pages.flatMap(page => page.elements);
        expect(panels).toHaveLength(44);
        for (const panel of panels) {
            expect(panel.title.trim()).not.toBe('');
            expect(panel.state).toBe('expanded');
        }
        const model = new Model(buildSurvey(locale));
        expect(model.getAllPanels().every(panel => (panel as any).hasTitle)).toBe(true);
    });

    it('titles English panels with their sub-control name and Portuguese ones with the translation', () => {
        const en = buildSurvey('en').pages[0].elements[0];
        const pt = buildSurvey('pt').pages[0].elements[0];
        expect(en.title).toBe('C1.1 Training Data Origin & Data Security');
        expect(en.title).toBe(en.name);
        expect(pt.title).toBe('C1.1 Origem e Segurança dos Dados de Treino');
        expect(pt.name).toBe(en.name);
    });

    it('parses the level from the English and Portuguese descriptions', () => {
        for (const locale of ['en', 'pt']) {
            for (const [index, question] of allQuestions(buildSurvey(locale)).entries()) {
                expect([question.name, parseLevel(question.description)]).toEqual([question.name, REQUIREMENTS[index].level]);
            }
        }
        expect(parseLevel('Nível: 3')).toBe(3);
        expect(parseLevel('Level: 2 | Role: D/V')).toBe(2);
        expect(parseLevel('')).toBe(0);
    });

    it('localizes titles, level labels, and answer choices', () => {
        const en = allQuestions(buildSurvey('en'))[0];
        const pt = allQuestions(buildSurvey('pt'))[0];
        expect(en.title).toMatch(/^\[C1\.1\.1\] Verify that/);
        expect(pt.title).toMatch(/^\[C1\.1\.1\] Verifique que/);
        expect(en.description).toBe('Level: 1');
        expect(pt.description).toBe('Nível: 1');
        expect(en.choices.map(choice => choice.text)).toEqual(['No', 'Yes, for some', 'Yes, for most', 'Yes, for all']);
        expect(pt.choices.map(choice => choice.text)).toEqual(['Não', 'Sim, para alguns', 'Sim, para a maioria', 'Sim, para todos']);
        expect(pt.choices.map(choice => choice.value)).toEqual([0, 0.25, 0.5, 1]);
    });

    it.each(['en', 'pt'])('loads into a SurveyJS model in %s', locale => {
        const model = new Model(buildSurvey(locale));
        expect(model.pages).toHaveLength(12);
        expect(model.getAllQuestions()).toHaveLength(213);
        expect(model.getPageByName('Control 12')).toBeTruthy();
        expect(model.getPageByName('Control 13')).toBeNull();

        const question = model.getQuestionByName('req_10_2_8')!;
        expect(question.title).toMatch(/^\[C10\.2\.8\]/);
        model.setValue('req_10_2_8', 0.5);
        expect(model.getValue('req_10_2_8')).toBe(0.5);
    });

    it('scores all 213 requirements by level through the calculator', () => {
        const answers: Record<string, number> = {};
        for (const requirement of REQUIREMENTS) answers[requirement.key] = 1;
        const calculator = new assessmentCalculator(answers);
        calculator.computeResults();
        expect(calculator.levelCompliance.L1.total).toBe(57);
        expect(calculator.levelCompliance.L2.total).toBe(110);
        expect(calculator.levelCompliance.L3.total).toBe(46);
        expect(calculator.overallScore).toBeCloseTo(3, 5);
    });
});

describe('sample report in public/', () => {
    const sample = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'public', 'aisvs-test-result.json'), 'utf8'));

    it('is a current report that answers every requirement', () => {
        expect(classifyReport(sample)).toBe('current');
        expect(sample['AISVS Version']).toBe(AISVS_VERSION);
        for (const requirement of REQUIREMENTS) expect(sample).toHaveProperty(requirement.key);
    });
});
