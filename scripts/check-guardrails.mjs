// Fails when a change adds lines that game the verify gate: skipped tests, TS suppressions, bare @ts-expect-error.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const SCANNED_FILE = /^(src|tests)\/.+\.(ts|tsx|js|jsx|mjs|cjs)$/;

const RULES = [
    { name: '.skip(', test: (line) => line.includes('.skip(') },
    { name: '.only(', test: (line) => line.includes('.only(') },
    { name: '@ts-ignore', test: (line) => line.includes('@ts-ignore') },
    { name: '@ts-nocheck', test: (line) => line.includes('@ts-nocheck') },
    { name: '@ts-expect-error without description', test: hasBareTsExpectError },
];

function hasBareTsExpectError(line) {
    const index = line.indexOf('@ts-expect-error');
    if (index === -1) return false;
    const description = line
        .slice(index + '@ts-expect-error'.length)
        .replace(/\*\/\s*$/, '')
        .replace(/^\s*(--|:)?/, '');
    return description.trim() === '';
}

export function findViolations(file, lineNumber, text) {
    return RULES.filter((rule) => rule.test(text)).map((rule) => ({
        file,
        line: lineNumber,
        pattern: rule.name,
        text,
    }));
}

// Returns [{ file, line, text }] for each added line in `git diff --unified=0` output.
export function parseAddedLines(diff) {
    const added = [];
    let file = null;
    let line = 0;
    for (const row of diff.split('\n')) {
        if (row.startsWith('+++ ')) {
            file = row.startsWith('+++ b/') ? row.slice(6) : null;
        } else if (row.startsWith('@@')) {
            line = Number(/\+(\d+)/.exec(row)[1]);
        } else if (row.startsWith('+') && file) {
            added.push({ file, line: line++, text: row.slice(1) });
        }
    }
    return added;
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
    const tracked = parseAddedLines(git('diff', '--unified=0', '--no-color', base));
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
    const violations = addedLines.flatMap(({ file, line, text }) => findViolations(file, line, text));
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

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
