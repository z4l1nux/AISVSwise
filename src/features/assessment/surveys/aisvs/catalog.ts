/**
 * Typed access to the AISVS catalog bundled with the app.
 *
 * `aisvs-<version>.json` is generated from a released OWASP AISVS version with
 * `scripts/sync-aisvs-catalog.mjs`. `aisvs-<version>.pt.json` holds the
 * Brazilian Portuguese texts and is maintained by hand; the i18n tests require
 * a translation for every chapter, section, and requirement.
 */
import en from './aisvs-1.01.json';
import pt from './aisvs-1.01.pt.json';
import { requirementKey } from './keys';

export { AISVS_VERSION, REQUIREMENT_KEY_PATTERN, isRequirementKey, requirementKey } from './keys';

export type RequirementLevel = 1 | 2 | 3;

export interface Requirement {
    /** Official requirement ID, e.g. `C1.1.1`. */
    id: string;
    level: RequirementLevel;
    text: string;
    textPt: string;
    /** Survey question name; see `requirementKey`. */
    key: string;
}

export interface Section {
    /** Official section ID, e.g. `C1.1`. */
    id: string;
    title: string;
    titlePt: string;
    /** Panel name used as the sub-control label, e.g. `C1.1 Training Data Origin & Data Security`. */
    name: string;
    requirements: Requirement[];
}

export interface Chapter {
    number: number;
    title: string;
    titlePt: string;
    /** Survey page name used for navigation and chart labels, e.g. `Control 1`. */
    pageName: string;
    sections: Section[];
}

export const CHAPTERS: Chapter[] = en.chapters.map(chapter => ({
    number: chapter.number,
    title: chapter.title,
    titlePt: pt.chapters[String(chapter.number) as keyof typeof pt.chapters],
    pageName: `Control ${chapter.number}`,
    sections: chapter.sections.map(section => ({
        id: section.id,
        title: section.title,
        titlePt: pt.sections[section.id as keyof typeof pt.sections],
        name: `${section.id} ${section.title}`,
        requirements: section.requirements.map(requirement => ({
            id: requirement.id,
            level: requirement.level as RequirementLevel,
            text: requirement.text,
            textPt: pt.requirements[requirement.id as keyof typeof pt.requirements],
            key: requirementKey(requirement.id),
        })),
    })),
}));

export const SECTIONS: Section[] = CHAPTERS.flatMap(chapter => chapter.sections);
export const REQUIREMENTS: Requirement[] = SECTIONS.flatMap(section => section.requirements);
