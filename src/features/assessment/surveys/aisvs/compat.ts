/**
 * Compatibility and import-validation helpers for saved assessment files.
 *
 * Before AISVS 1.01, AISVSwise used a pre-1.0 draft with 14 controls and
 * question names such as `q_c01_1_1_1`. Those names cannot be mapped to the
 * released standard, so such files are recognised and refused instead of being
 * silently mixed with current answers. Imported files are untrusted: only
 * known keys with valid values are kept.
 */
import { AISVS_VERSION, REMOVED_PAGE_NAMES, isLegacyAnswerKey, isRequirementKey } from './keys';

/** Metadata key written into saved assessment files. */
export const VERSION_KEY = 'AISVS Version';

/** Largest assessment file accepted on import. A full report is well under 100 KB. */
export const MAX_REPORT_BYTES = 1024 * 1024;

export type ReportKind = 'current' | 'legacy-draft' | 'other-version' | 'unknown';

/**
 * Classifies parsed assessment JSON. Never throws; malformed input is `unknown`.
 * A file stamped with a different AISVS version is `other-version`: requirement
 * IDs can change meaning between releases, so it must not be scored as current.
 */
export function classifyReport(parsed: unknown): ReportKind {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return 'unknown';
    const keys = Object.keys(parsed);
    if (keys.some(isLegacyAnswerKey)) return 'legacy-draft';
    const stamp = (parsed as Record<string, unknown>)[VERSION_KEY];
    if (typeof stamp === 'string' && stamp !== AISVS_VERSION) return 'other-version';
    if (keys.some(isRequirementKey)) return 'current';
    return 'unknown';
}

const ANSWER_VALUES = new Set<unknown>([0, 0.25, 0.5, 1]);
const TEXT_FIELDS = ['Company Name', 'Project name', 'Description of Project'];
const MAX_TEXT_LENGTH = 4000;

function sanitizeAnalysis(value: unknown): Record<string, string> | null {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const record = value as Record<string, unknown>;
    const fields = ['timestamp', 'provider', 'model', 'analysis'] as const;
    if (!fields.every(field => typeof record[field] === 'string')) return null;
    return Object.fromEntries(fields.map(field => [field, record[field] as string]));
}

/**
 * Keeps only what an assessment file may contain: answers to current
 * requirements (0, 0.25, 0.5, 1, or null), the project description fields, the
 * version stamp, and a well-formed saved AI analysis. Everything else, including
 * out-of-range or non-numeric answers, is dropped so it cannot distort scores.
 */
export function sanitizeReport(parsed: Record<string, unknown>): Record<string, unknown> {
    const clean: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(parsed)) {
        if (isRequirementKey(key)) {
            if (value === null || ANSWER_VALUES.has(value)) clean[key] = value;
        } else if (TEXT_FIELDS.includes(key)) {
            if (typeof value === 'string') clean[key] = value.slice(0, MAX_TEXT_LENGTH);
        } else if (key === VERSION_KEY) {
            if (typeof value === 'string') clean[key] = value.slice(0, 32);
        } else if (key === 'llmAnalysis') {
            const analysis = sanitizeAnalysis(value);
            if (analysis) clean[key] = analysis;
        }
    }
    return clean;
}

/** Returns a copy of the assessment state without answers from the pre-1.0 draft. */
export function withoutLegacyAnswers<T extends Record<string, unknown>>(state: T): Partial<T> {
    return Object.fromEntries(Object.entries(state).filter(([key]) => !isLegacyAnswerKey(key))) as Partial<T>;
}

/** Returns a copy of an assessment state stamped with the AISVS version it answers. */
export function stampVersion<T extends Record<string, unknown>>(state: T): T & { [VERSION_KEY]: string } {
    return { ...state, [VERSION_KEY]: AISVS_VERSION };
}

/**
 * Removes pre-1.0 draft data left in `sessionStorage` by a tab that stayed open
 * across the upgrade: draft answers (and the AI analysis written for them) and
 * a saved position on a page that no longer exists. Returns true when anything
 * was removed.
 */
export function purgeLegacySessionState(storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>): boolean {
    let purged = false;
    for (const name of ['assessmentState', 'loadedResults', 'prevResults']) {
        const raw = storage.getItem(name);
        if (!raw) continue;
        try {
            const parsed: unknown = JSON.parse(raw);
            if (classifyReport(parsed) !== 'legacy-draft') continue;
            // An AI analysis describes the draft questionnaire, so it goes with the answers.
            const { llmAnalysis: _draftAnalysis, ...cleaned } = withoutLegacyAnswers(parsed as Record<string, unknown>);
            if (name === 'assessmentState' && Object.keys(cleaned).length > 0) {
                storage.setItem(name, JSON.stringify(cleaned));
            } else {
                storage.removeItem(name);
            }
            purged = true;
        } catch {
            // Unparseable state is handled by the existing readers.
        }
    }

    const page = storage.getItem('navbarState');
    if (page && REMOVED_PAGE_NAMES.includes(page)) {
        storage.removeItem('navbarState');
        purged = true;
    }
    return purged;
}
