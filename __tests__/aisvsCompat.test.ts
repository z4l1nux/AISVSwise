import {
    MAX_REPORT_BYTES,
    VERSION_KEY,
    classifyReport,
    purgeLegacySessionState,
    sanitizeReport,
    stampVersion,
    withoutLegacyAnswers,
} from '../src/features/assessment/surveys/aisvs/compat';
import { AISVS_VERSION, isLegacyAnswerKey } from '../src/features/assessment/surveys/aisvs/keys';

describe('pre-1.0 draft report detection', () => {
    it('recognises draft answer keys and nothing else', () => {
        expect(isLegacyAnswerKey('q_c01_1_1_1')).toBe(true);
        expect(isLegacyAnswerKey('q_c13_13_5_3')).toBe(true);
        expect(isLegacyAnswerKey('req_1_1_1')).toBe(false);
        expect(isLegacyAnswerKey('Company Name')).toBe(false);
    });

    it('classifies reports', () => {
        expect(classifyReport({ q_c01_1_1_1: 1, 'Company Name': 'ACME' })).toBe('legacy-draft');
        expect(classifyReport({ req_1_1_1: 1, 'Company Name': 'ACME' })).toBe('current');
        expect(classifyReport({ req_1_1_1: 1, [VERSION_KEY]: AISVS_VERSION })).toBe('current');
        expect(classifyReport({ 'Company Name': 'ACME' })).toBe('unknown');
        expect(classifyReport([])).toBe('unknown');
        expect(classifyReport(null)).toBe('unknown');
        expect(classifyReport('q_c01_1_1_1')).toBe('unknown');
    });

    it('refuses a file that mixes draft and current answers instead of loading half of it', () => {
        expect(classifyReport({ q_c01_1_1_1: 1, req_1_1_1: 1 })).toBe('legacy-draft');
    });

    it('refuses a file stamped for another AISVS version', () => {
        expect(classifyReport({ req_1_1_1: 1, [VERSION_KEY]: '1.02' })).toBe('other-version');
        expect(classifyReport({ req_1_1_1: 1, [VERSION_KEY]: '2.0' })).toBe('other-version');
        // A non-string stamp is not a version claim; it is dropped by sanitizeReport.
        expect(classifyReport({ req_1_1_1: 1, [VERSION_KEY]: 1.01 })).toBe('current');
    });

    it('strips draft answers and keeps everything else', () => {
        expect(withoutLegacyAnswers({ q_c01_1_1_1: 1, req_2_1_1: 0.5, 'Company Name': 'ACME' }))
            .toEqual({ req_2_1_1: 0.5, 'Company Name': 'ACME' });
    });

    it('stamps the AISVS version without mutating the original', () => {
        const state = { req_1_1_1: 1 };
        const stamped = stampVersion(state);
        expect(stamped[VERSION_KEY]).toBe(AISVS_VERSION);
        expect(state).toEqual({ req_1_1_1: 1 });
    });
});

describe('sanitizeReport', () => {
    it('keeps valid answers, project fields, the stamp, and a well-formed analysis', () => {
        const analysis = { timestamp: '2026-12-25T10:00:00Z', provider: 'ollama', model: 'm', analysis: '## Result' };
        const input = {
            req_1_1_1: 0, req_1_1_2: 0.25, req_1_1_3: 0.5, req_1_1_4: 1, req_1_1_5: null,
            'Company Name': 'ACME', 'Project name': 'P', 'Description of Project': 'D',
            [VERSION_KEY]: AISVS_VERSION, llmAnalysis: analysis,
        };
        expect(sanitizeReport(input)).toEqual(input);
    });

    it('drops answers that are not on the answer scale, so scores cannot become NaN or exceed 3', () => {
        const clean = sanitizeReport({ req_1_1_1: 'x', req_1_1_2: 1000, req_1_1_3: -1, req_1_1_4: '1', req_1_1_5: true, req_1_1_6: 0.3, req_1_1_7: [1] });
        expect(clean).toEqual({});
    });

    it('drops unknown keys and keys that cannot be answers', () => {
        const input = JSON.parse('{"__proto__": {"polluted": true}, "constructor": 1, "navbarState": "Control 1", "q_c01_1_1_1": 1, "req_1_1": 1, "req_a_b_c": 1, "req_1_1_1": 1}');
        const clean = sanitizeReport(input);
        expect(clean).toEqual({ req_1_1_1: 1 });
        expect(({} as any).polluted).toBeUndefined();
    });

    it('drops malformed analyses and non-string project fields, and bounds text length', () => {
        expect(sanitizeReport({ llmAnalysis: { analysis: 'only one field' } })).toEqual({});
        expect(sanitizeReport({ llmAnalysis: 'text' })).toEqual({});
        expect(sanitizeReport({ 'Company Name': { a: 1 }, 'Project name': 5 })).toEqual({});
        expect(sanitizeReport({ 'Company Name': 'x'.repeat(10000) })['Company Name']).toHaveLength(4000);
        expect(sanitizeReport({ [VERSION_KEY]: 'x'.repeat(100) })[VERSION_KEY]).toHaveLength(32);
    });

    it('does not copy extra fields from an analysis', () => {
        const clean = sanitizeReport({
            llmAnalysis: { timestamp: 't', provider: 'p', model: 'm', analysis: 'a', extra: '<img onerror=x>' },
        });
        expect(clean.llmAnalysis).toEqual({ timestamp: 't', provider: 'p', model: 'm', analysis: 'a' });
    });

    it('declares a size limit for imported files', () => {
        expect(MAX_REPORT_BYTES).toBe(1024 * 1024);
    });
});

describe('purgeLegacySessionState', () => {
    beforeEach(() => sessionStorage.clear());

    it('removes draft-only state left by a tab that stayed open', () => {
        sessionStorage.setItem('assessmentState', JSON.stringify({ q_c01_1_1_1: 1 }));
        sessionStorage.setItem('prevResults', JSON.stringify({ q_c02_2_1_1: 0.5 }));
        expect(purgeLegacySessionState(sessionStorage)).toBe(true);
        expect(sessionStorage.getItem('assessmentState')).toBeNull();
        expect(sessionStorage.getItem('prevResults')).toBeNull();
    });

    it('keeps current answers and metadata when draft answers are mixed in', () => {
        sessionStorage.setItem('assessmentState', JSON.stringify({
            q_c01_1_1_1: 1,
            req_1_1_1: 0.5,
            'Company Name': 'ACME',
        }));
        expect(purgeLegacySessionState(sessionStorage)).toBe(true);
        expect(JSON.parse(sessionStorage.getItem('assessmentState')!)).toEqual({
            req_1_1_1: 0.5,
            'Company Name': 'ACME',
        });
    });

    it('drops the AI analysis that was written for the draft questionnaire', () => {
        sessionStorage.setItem('assessmentState', JSON.stringify({
            q_c01_1_1_1: 1,
            'Company Name': 'ACME',
            llmAnalysis: { timestamp: 't', provider: 'p', model: 'm', analysis: 'analysis of 14 controls' },
        }));
        expect(purgeLegacySessionState(sessionStorage)).toBe(true);
        expect(JSON.parse(sessionStorage.getItem('assessmentState')!)).toEqual({ 'Company Name': 'ACME' });
    });

    it('keeps the AI analysis of a current assessment', () => {
        const state = { req_1_1_1: 1, llmAnalysis: { timestamp: 't', provider: 'p', model: 'm', analysis: 'a' } };
        sessionStorage.setItem('assessmentState', JSON.stringify(state));
        expect(purgeLegacySessionState(sessionStorage)).toBe(false);
        expect(JSON.parse(sessionStorage.getItem('assessmentState')!)).toEqual(state);
    });

    it('forgets a saved position on a control page that no longer exists', () => {
        sessionStorage.setItem('navbarState', 'Control 14');
        expect(purgeLegacySessionState(sessionStorage)).toBe(true);
        expect(sessionStorage.getItem('navbarState')).toBeNull();

        sessionStorage.setItem('navbarState', 'Control 12');
        expect(purgeLegacySessionState(sessionStorage)).toBe(false);
        expect(sessionStorage.getItem('navbarState')).toBe('Control 12');
    });

    it('leaves current and unparseable state untouched', () => {
        sessionStorage.setItem('assessmentState', JSON.stringify({ req_1_1_1: 1 }));
        sessionStorage.setItem('prevResults', '{not json');
        expect(purgeLegacySessionState(sessionStorage)).toBe(false);
        expect(JSON.parse(sessionStorage.getItem('assessmentState')!)).toEqual({ req_1_1_1: 1 });
        expect(sessionStorage.getItem('prevResults')).toBe('{not json');
    });
});
