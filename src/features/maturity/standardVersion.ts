/**
 * Handling of targets and action plans saved before AISVS 1.01.
 *
 * Earlier builds used a pre-1.0 draft whose sub-control IDs (`C1.1`, `C5.4`, ...)
 * identify different requirements in AISVS 1.01 or no longer exist. Reusing them
 * would attach targets and plans to the wrong sub-control, so data saved without
 * a version marker is moved to an archive key (never deleted) and the user is
 * told how to download it.
 */
import { AISVS_VERSION } from '../assessment/surveys/aisvs/keys';

export const STANDARD_VERSION_KEY = 'aisvswise_aisvs_version';
export const LEGACY_ARCHIVE_SUFFIX = '_legacy_draft';

/** localStorage keys that hold data tied to sub-control IDs. */
export const MATURITY_DATA_KEYS = ['aisvswise_targets', 'aisvswise_action_plans'] as const;

function getStorage(): Storage | null {
    if (typeof window === 'undefined') return null;
    try {
        return window.localStorage;
    } catch {
        return null;
    }
}

/**
 * Archives targets and plans that predate AISVS 1.01 (no version marker) and
 * records the current version. Call it before reading or writing either key,
 * so a write can never be mistaken for legacy data.
 *
 * Returns false when stored data could not be made safe to use: archiving
 * failed, or an archive already exists and would be overwritten. Readers must
 * then treat the data as empty and writers must not write, so nothing stored is
 * lost or applied to the wrong sub-control.
 *
 * The marker only records that data postdates the draft. A future release that
 * renumbers sub-controls must also compare the marker with `AISVS_VERSION`.
 */
export function ensureCurrentStandard(): boolean {
    const storage = getStorage();
    if (!storage) return true;
    try {
        if (storage.getItem(STANDARD_VERSION_KEY) !== null) return true;

        const pending = MATURITY_DATA_KEYS.filter(key => storage.getItem(key) !== null);
        // Never overwrite an earlier archive; the user must download or delete it first.
        if (pending.some(key => storage.getItem(key + LEGACY_ARCHIVE_SUFFIX) !== null)) return false;

        for (const key of pending) {
            storage.setItem(key + LEGACY_ARCHIVE_SUFFIX, storage.getItem(key)!);
            storage.removeItem(key);
        }
        storage.setItem(STANDARD_VERSION_KEY, AISVS_VERSION);
        return true;
    } catch {
        return false;
    }
}

export const ARCHIVE_FAILED_MESSAGE =
    'Saved data from an earlier AISVS draft could not be archived, so nothing was changed. Free browser storage and try again.';

export interface LegacyArchive {
    targets: unknown;
    actionPlans: unknown;
}

function parseOrNull(raw: string | null): unknown {
    if (raw === null) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return raw;
    }
}

/** Returns archived pre-1.01 targets and plans, or null when there are none. */
export function readLegacyArchive(): LegacyArchive | null {
    const storage = getStorage();
    if (!storage) return null;
    try {
        const [targetsKey, plansKey] = MATURITY_DATA_KEYS.map(key => key + LEGACY_ARCHIVE_SUFFIX);
        const targets = storage.getItem(targetsKey);
        const plans = storage.getItem(plansKey);
        if (targets === null && plans === null) return null;
        return { targets: parseOrNull(targets), actionPlans: parseOrNull(plans) };
    } catch {
        return null;
    }
}

/** Permanently removes the archive after the user dismisses the notice. */
export function clearLegacyArchive(): void {
    const storage = getStorage();
    if (!storage) return;
    try {
        for (const key of MATURITY_DATA_KEYS) storage.removeItem(key + LEGACY_ARCHIVE_SUFFIX);
    } catch {
        // Nothing else to do; the notice will be offered again.
    }
}
