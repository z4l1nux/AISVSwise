#!/usr/bin/env node
/**
 * Regenerates the English AISVS catalog used by the assessment.
 *
 * Usage:
 *   node scripts/sync-aisvs-catalog.mjs <upstream-en-dir> <version> [output.json]
 *
 * <upstream-en-dir> is the `en/` folder of a released OWASP AISVS version
 * (for example `1.01/en` in https://github.com/OWASP/AISVS at tag v1.01).
 * Only chapter files (`0x10-C<NN>-*.md`) are read; appendices are ignored.
 *
 * The script reads local Markdown only. It makes no network requests and runs
 * no upstream code. Requirement rows without a level (for example placeholders
 * for removed requirements) are skipped and reported. Requirement text that
 * contains `<`, `>`, `{`, `}`, or a backslash stops the script so a person
 * can review it. After syncing, update `AISVS_VERSION` in
 * `src/features/assessment/surveys/aisvs/keys.ts`.
 */
import fs from 'node:fs';
import path from 'node:path';

const [dir, version, outArg] = process.argv.slice(2);
if (!dir || !version) {
    console.error('Usage: node scripts/sync-aisvs-catalog.mjs <upstream-en-dir> <version> [output.json]');
    process.exit(1);
}
if (!/^\d+\.\d+(\.\d+)?$/.test(version)) {
    console.error(`Invalid version "${version}"; expected something like 1.01`);
    process.exit(1);
}
const out = outArg ?? path.join('src', 'features', 'assessment', 'surveys', 'aisvs', `aisvs-${version}.json`);

const files = fs.readdirSync(dir).filter(file => /^0x10-C\d+-.*\.md$/.test(file)).sort();
if (files.length === 0) {
    console.error(`No chapter files (0x10-C*.md) found in ${dir}`);
    process.exit(1);
}

const chapters = [];
const skipped = [];

for (const file of files) {
    const lines = fs.readFileSync(path.join(dir, file), 'utf8').split(/\r?\n/);
    let chapter = null;
    let section = null;

    lines.forEach((line, index) => {
        const where = `${file}:${index + 1}`;
        let match;
        if ((match = line.match(/^# C(\d+) (.+?)\s*$/))) {
            chapter = { number: Number(match[1]), title: match[2], sections: [] };
            chapters.push(chapter);
        } else if ((match = line.match(/^## C(\d+)\.(\d+) (.+?)\s*$/))) {
            if (!chapter || chapter.number !== Number(match[1])) {
                throw new Error(`${where}: section C${match[1]}.${match[2]} is outside its chapter`);
            }
            section = { id: `C${match[1]}.${match[2]}`, title: match[3], requirements: [] };
            chapter.sections.push(section);
        } else if ((match = line.match(/^\|\s*\*\*(\d+\.\d+\.\d+)\*\*\s*\|(.*)\|\s*([123]?)\s*\|\s*$/))) {
            const [, id, rawText, level] = match;
            if (!level) {
                skipped.push(`${where}: C${id} ${rawText.trim()}`);
                return;
            }
            const [c, s] = id.split('.').map(Number);
            if (!chapter || !section || c !== chapter.number || `C${c}.${s}` !== section.id) {
                throw new Error(`${where}: requirement C${id} does not belong to section ${section?.id}`);
            }
            const text = rawText.trim().replace(/\*\*/g, '').replace(/`/g, '').replace(/\s+/g, ' ');
            // The survey renders this text; refuse anything that looks like markup
            // instead of passing third-party content through.
            if (/[<>{}\\]/.test(text)) throw new Error(`${where}: C${id} contains markup characters (< > { } \\); review the upstream text`);
            section.requirements.push({ id: `C${id}`, level: Number(level), text });
        } else if (/^\|\s*\*\*\d/.test(line)) {
            throw new Error(`${where}: unrecognized requirement row`);
        }
    });
}

const seen = new Set();
for (const chapter of chapters) {
    for (const section of chapter.sections) {
        for (const requirement of section.requirements) {
            if (seen.has(requirement.id)) throw new Error(`Duplicate requirement ${requirement.id}`);
            seen.add(requirement.id);
        }
    }
}

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, `${JSON.stringify({ version, chapters }, null, 2)}\n`);

const sections = chapters.reduce((sum, chapter) => sum + chapter.sections.length, 0);
console.log(`AISVS ${version}: ${chapters.length} chapters, ${sections} sections, ${seen.size} active requirements -> ${out}`);
if (skipped.length) console.log(`Skipped (no level):\n  ${skipped.join('\n  ')}`);
