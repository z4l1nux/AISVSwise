import { CHAPTERS } from './catalog';

/** Answer scale shared by every requirement. Values drive the score calculation. */
const CHOICES = [
    { value: 0, text: 'No', textPt: 'Não' },
    { value: 0.25, text: 'Yes, for some', textPt: 'Sim, para alguns' },
    { value: 0.5, text: 'Yes, for most', textPt: 'Sim, para a maioria' },
    { value: 1, text: 'Yes, for all', textPt: 'Sim, para todos' },
];

/**
 * Builds the SurveyJS definition of the AISVS assessment for a locale.
 *
 * Page and panel `name`s are stable English identifiers (they key navigation,
 * charts, and the sub-control catalog). For Portuguese only the visible
 * `title`s, the level description, and the choice labels change.
 */
export function buildSurvey(locale = 'en') {
    const pt = locale === 'pt';

    const pages = CHAPTERS.map(chapter => ({
        name: chapter.pageName,
        ...(pt ? { title: `Controle ${chapter.number}` } : {}),
        elements: chapter.sections.map(section => ({
            type: 'panel',
            name: section.name,
            // The panel header and the next/previous sub-control navigation need a
            // title and an explicit state; English shows the panel name as its title.
            title: pt ? `${section.id} ${section.titlePt}` : section.name,
            state: 'expanded',
            elements: section.requirements.map(requirement => ({
                type: 'radiogroup',
                name: requirement.key,
                title: `[${requirement.id}] ${pt ? requirement.textPt : requirement.text}`,
                // `Level: N` is parsed by the calculator (see parseLevel); keep the format.
                description: `${pt ? 'Nível' : 'Level'}: ${requirement.level}`,
                choices: CHOICES.map(choice => ({
                    value: choice.value,
                    weight: 1,
                    text: pt ? choice.textPt : choice.text,
                })),
            })),
        })),
    }));

    return { pages, questionStartIndex: '1' };
}
