import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const SCANNED_FILE = /^(src|tests)\/.+\.(ts|tsx|js|jsx|mjs|cjs)$/;

const TEST_FUNCTION = '(?:it|test|describe|suite|bench)';

const RULES = [
    { name: '.skip(', test: (line) => /\.\s*skip(?:If)?\s*[.(]/.test(line) },
    { name: '.only(', test: (line) => /\.\s*only\s*[.(]/.test(line) },
    {
        name: 'skipped or focused test',
        test: (line) =>
            new RegExp(`\\b${TEST_FUNCTION}\\s*\\.\\s*(?:runIf|todo)\\b`).test(line) ||
            /(?<![\w$.])(?:xit|xdescribe|xtest|fit|fdescribe)\s*\(/.test(line),
    },
    { name: '@ts-ignore', test: (line) => /@ts-ignore/i.test(line) },
    { name: '@ts-nocheck', test: (line) => /@ts-nocheck/i.test(line) },
    { name: '@ts-expect-error without description', test: hasBareTsExpectError },
];

function hasBareTsExpectError(line) {
    const match = /@ts-expect-error/i.exec(line);
    if (!match) return false;
    const description = line
        .slice(match.index + match[0].length)
        .split('*/')[0]
        .replace(/^[\s:-]+/, '');
    return description.trim() === '';
}

export function findViolations({ file, line, text }) {
    return RULES.filter((rule) => rule.test(text)).map((rule) => ({
        file,
        line,
        pattern: rule.name,
        text,
    }));
}

function parseHeaderPath(header, prefix) {
    const rawPath = header.replace(/\t.*$/, '');
    if (rawPath === '/dev/null') return null;
    const unquotedPath = rawPath.startsWith('"') ? rawPath.slice(1, -1).replace(/\\(["\\])/g, '$1') : rawPath;
    return unquotedPath.startsWith(prefix) ? unquotedPath.slice(prefix.length) : null;
}

export function parseAddedLines(diff) {
    const addedLines = [];
    let file = null;
    let newLineNumber = 0;
    let afterOldFileHeader = false;
    for (const diffRow of diff.split('\n')) {
        if (afterOldFileHeader && diffRow.startsWith('+++ ')) {
            file = parseHeaderPath(diffRow.slice(4), 'b/');
            afterOldFileHeader = false;
            continue;
        }
        afterOldFileHeader = diffRow.startsWith('--- ');
        if (afterOldFileHeader) continue;
        if (diffRow.startsWith('@@')) {
            newLineNumber = Number(/\+(\d+)/.exec(diffRow)[1]);
        } else if (diffRow.startsWith('+') && file) {
            addedLines.push({ file, line: newLineNumber++, text: diffRow.slice(1) });
        } else if (diffRow.startsWith(' ')) {
            newLineNumber++;
        }
    }
    return addedLines;
}

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28 });

function resolveBase() {
    if (process.env.GUARDRAIL_BASE) return process.env.GUARDRAIL_BASE;
    try {
        return git('merge-base', 'HEAD', 'origin/main').trim();
    } catch {
        return null;
    }
}

function collectAddedLines(base) {
    const tracked = parseAddedLines(git('-c', 'core.quotePath=false', 'diff', '--unified=0', '--no-color', base));
    const untracked = git('ls-files', '--others', '--exclude-standard')
        .split('\n')
        .filter((file) => SCANNED_FILE.test(file))
        .flatMap((file) =>
            readFileSync(file, 'utf8')
                .split('\n')
                .map((text, index) => ({ file, line: index + 1, text }))
        );
    return [...tracked, ...untracked].filter(({ file }) => SCANNED_FILE.test(file));
}

function main() {
    const base = resolveBase();
    if (!base) {
        console.error('guardrails: no base commit. Fetch origin/main or set GUARDRAIL_BASE=<ref>.');
        process.exit(2);
    }
    let addedLines;
    try {
        addedLines = collectAddedLines(base);
    } catch (error) {
        console.error(`guardrails: could not diff against ${base}: ${error.message}`);
        process.exit(2);
    }
    const violations = addedLines.flatMap(({ file, line, text }) => findViolations({ file, line, text }));
    if (violations.length === 0) {
        console.log(`guardrails: ok (${addedLines.length} added lines checked)`);
        return;
    }
    for (const { file, line, pattern, text } of violations) console.log(`${file}:${line}  ${pattern}  ${text.trim()}`);
    console.log(
        '\nguardrails: fix the code instead of skipping tests or suppressing types. ' +
            'If a suppression is truly needed, use `@ts-expect-error -- reason`.'
    );
    process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
