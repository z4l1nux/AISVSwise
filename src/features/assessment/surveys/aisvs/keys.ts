/**
 * Constants and helpers that identify AISVS answers and versions.
 *
 * Kept free of the catalog JSON so shared code (`_app`, report import) does not
 * pull the full catalog into every page bundle. `catalog.ts` re-exports these
 * and a test checks that `AISVS_VERSION` matches the bundled catalog.
 */

/** AISVS release implemented by the bundled catalog. Update with `scripts/sync-aisvs-catalog.mjs`. */
export const AISVS_VERSION = '1.01';

/** Maps an official requirement ID (`C10.2.8`) to its survey question name (`req_10_2_8`). */
export function requirementKey(id: string): string {
    return `req_${id.replace(/^C/, '').replace(/\./g, '_')}`;
}

export const REQUIREMENT_KEY_PATTERN = /^req_\d+_\d+_\d+$/;

export function isRequirementKey(key: string): boolean {
    return REQUIREMENT_KEY_PATTERN.test(key);
}

/** Answer keys written by builds that assessed the pre-1.0 draft, e.g. `q_c01_1_1_1`. */
export const LEGACY_ANSWER_PATTERN = /^q_c\d{2}_\d+_\d+_\d+$/;

export function isLegacyAnswerKey(key: string): boolean {
    return LEGACY_ANSWER_PATTERN.test(key);
}

/** Survey pages that existed in the 14-control draft but not in AISVS 1.01. */
export const REMOVED_PAGE_NAMES: readonly string[] = ['Control 13', 'Control 14'];
