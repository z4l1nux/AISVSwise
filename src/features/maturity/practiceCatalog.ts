import { CHAPTERS } from '../assessment/surveys/aisvs/catalog';

export interface Control {
    name: string;
    practices: { id: string; name: string }[];
}

/**
 * AISVS chapters ("controls") and their sections ("sub-controls", called
 * practices in the scoring code). Derived from the bundled AISVS catalog so the
 * survey, calculator, targets, and plans always agree.
 */
export const CONTROLS: Control[] = CHAPTERS.map(chapter => ({
    name: chapter.pageName,
    practices: chapter.sections.map(section => ({ id: section.id, name: section.name })),
}));

export const PRACTICE_CATALOG = CONTROLS.flatMap(control =>
    control.practices.map(practice => ({ ...practice, control: control.name })),
);

export const PRACTICE_IDS = PRACTICE_CATALOG.map(practice => practice.id);

export function findPractice(id: string) {
    return PRACTICE_CATALOG.find(practice => practice.id === id) ?? null;
}

export function findControl(name: string) {
    return CONTROLS.find(control => control.name === name) ?? null;
}
