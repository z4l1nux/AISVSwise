import {
    ACTION_PLANS_STORAGE_KEY,
    createActionPlan,
    loadActionPlans,
    saveActionPlans,
} from '../src/features/maturity/actionPlans';
import { TARGETS_STORAGE_KEY, clearTargets, loadTargets, saveTargets } from '../src/features/maturity/targets';
import {
    LEGACY_ARCHIVE_SUFFIX,
    STANDARD_VERSION_KEY,
    clearLegacyArchive,
    ensureCurrentStandard,
    readLegacyArchive,
} from '../src/features/maturity/standardVersion';

const LEGACY_TARGETS = { 'C1.1': { target: 2, notes: 'draft target' }, 'C5.4': { target: 3 } };
const LEGACY_PLANS = [{
    id: 'p1',
    practiceId: 'C1.1',
    title: 'Plan from the draft',
    status: 'pending',
    priority: 'high',
    createdAt: '2026-01-01T00:00:00.000Z',
}];

function seedLegacyData() {
    localStorage.setItem(TARGETS_STORAGE_KEY, JSON.stringify(LEGACY_TARGETS));
    localStorage.setItem(ACTION_PLANS_STORAGE_KEY, JSON.stringify(LEGACY_PLANS));
}

describe('targets and plans saved before AISVS 1.01', () => {
    beforeEach(() => localStorage.clear());

    it('archives unversioned data instead of applying it to different sub-controls', () => {
        seedLegacyData();

        expect(loadTargets()).toEqual({});
        expect(loadActionPlans()).toEqual([]);

        expect(localStorage.getItem(TARGETS_STORAGE_KEY)).toBeNull();
        expect(localStorage.getItem(ACTION_PLANS_STORAGE_KEY)).toBeNull();
        expect(localStorage.getItem(STANDARD_VERSION_KEY)).toBe('1.01');
        expect(readLegacyArchive()).toEqual({ targets: LEGACY_TARGETS, actionPlans: LEGACY_PLANS });
    });

    it('archives both datasets even when only one of them is read first', () => {
        seedLegacyData();
        loadActionPlans();
        expect(localStorage.getItem(TARGETS_STORAGE_KEY)).toBeNull();
        expect(localStorage.getItem(TARGETS_STORAGE_KEY + LEGACY_ARCHIVE_SUFFIX)).not.toBeNull();
        expect(loadTargets()).toEqual({});
    });

    it('archives legacy data before a write so the write is never mistaken for legacy', () => {
        seedLegacyData();
        saveTargets({ 'C1.1': { target: 1 } });

        expect(loadTargets()).toEqual({ 'C1.1': { target: 1, notes: undefined } });
        expect(readLegacyArchive()?.actionPlans).toEqual(LEGACY_PLANS);
        expect(localStorage.getItem(ACTION_PLANS_STORAGE_KEY)).toBeNull();
    });

    it('keeps versioned data and new plans untouched across loads', () => {
        createActionPlan([], { practiceId: 'C2.1', title: 'Filter prompts', status: 'pending', priority: 'low' });
        expect(loadActionPlans()).toHaveLength(1);
        expect(loadActionPlans()).toHaveLength(1);
        expect(readLegacyArchive()).toBeNull();
    });

    it('does nothing for a fresh install', () => {
        expect(loadTargets()).toEqual({});
        expect(readLegacyArchive()).toBeNull();
        expect(localStorage.getItem(STANDARD_VERSION_KEY)).toBe('1.01');
    });

    it('never overwrites an existing archive and clears it only on request', () => {
        seedLegacyData();
        ensureCurrentStandard();
        const archived = localStorage.getItem(TARGETS_STORAGE_KEY + LEGACY_ARCHIVE_SUFFIX);

        saveTargets({ 'C2.1': { target: 2 } });
        ensureCurrentStandard();
        expect(localStorage.getItem(TARGETS_STORAGE_KEY + LEGACY_ARCHIVE_SUFFIX)).toBe(archived);

        clearLegacyArchive();
        expect(readLegacyArchive()).toBeNull();
        expect(loadTargets()).toEqual({ 'C2.1': { target: 2, notes: undefined } });
    });

    it('treats data as empty when it cannot be archived', () => {
        seedLegacyData();
        const setItem = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('quota exceeded');
        });
        try {
            expect(loadTargets()).toEqual({});
            expect(loadActionPlans()).toEqual([]);
        } finally {
            setItem.mockRestore();
        }
        // Nothing was lost: the original data is still stored for a later retry.
        expect(localStorage.getItem(TARGETS_STORAGE_KEY)).not.toBeNull();
    });

    it('refuses to save over draft data that could not be archived', () => {
        seedLegacyData();
        const draftTargets = localStorage.getItem(TARGETS_STORAGE_KEY);
        const draftPlans = localStorage.getItem(ACTION_PLANS_STORAGE_KEY);
        const setItem = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('quota exceeded');
        });
        try {
            expect(() => saveTargets({ 'C2.1': { target: 2 } })).toThrow(/could not be archived/);
            expect(() => saveActionPlans([])).toThrow(/could not be archived/);
            expect(() => clearTargets()).toThrow(/could not be archived/);
        } finally {
            setItem.mockRestore();
        }
        expect(localStorage.getItem(TARGETS_STORAGE_KEY)).toBe(draftTargets);
        expect(localStorage.getItem(ACTION_PLANS_STORAGE_KEY)).toBe(draftPlans);
        expect(localStorage.getItem(STANDARD_VERSION_KEY)).toBeNull();

        // Once storage works again, the draft data is archived intact and saving succeeds.
        saveTargets({ 'C2.1': { target: 2 } });
        expect(readLegacyArchive()).toEqual({ targets: LEGACY_TARGETS, actionPlans: LEGACY_PLANS });
    });

    it('does not overwrite an earlier archive when the marker is missing and the key holds data', () => {
        // State after a partial failure: archive of the draft exists, new data was written, marker never set.
        const draftArchive = JSON.stringify(LEGACY_TARGETS);
        localStorage.setItem(TARGETS_STORAGE_KEY + LEGACY_ARCHIVE_SUFFIX, draftArchive);
        localStorage.setItem(TARGETS_STORAGE_KEY, JSON.stringify({ 'C2.1': { target: 3 } }));

        expect(ensureCurrentStandard()).toBe(false);
        expect(loadTargets()).toEqual({});
        expect(localStorage.getItem(TARGETS_STORAGE_KEY + LEGACY_ARCHIVE_SUFFIX)).toBe(draftArchive);
        expect(localStorage.getItem(TARGETS_STORAGE_KEY)).toBe(JSON.stringify({ 'C2.1': { target: 3 } }));
        expect(() => saveTargets({})).toThrow(/could not be archived/);
    });
});
