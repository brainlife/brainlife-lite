#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const TARGET_DIR = 'src/lib';
const SOURCES = [
    'src/utils/helper',
    'src/utils/common',
    'src/utils/xlsx.helpers',
    'src/utils/imageCache',
    'src/utils/jsonViewer',
    'src/utils/neuroglancer.utils',
    'src/utils/externalNifti.utils',
    'src/utils/stagedNifti.utils',
    'src/utils/stagedTract.utils',
    'src/utils/zarrVectors.utils',
    'src/hooks/useWebSocket',
    'src/hooks/useInView',
];
const EXTENSIONS = ['.ts', '.tsx'];
const SEARCH_ROOTS = ['src', 'tests', 'e2e'];
const ALIASES = { '@/': 'src/', '@hooks/': 'src/hooks/', '@models/': 'src/models/', '@components/': 'src/components/' };

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });

const moves = new Map();
for (const source of SOURCES) {
    for (const ext of EXTENSIONS) {
        for (const file of [`${source}${ext}`, `${source}.spec${ext}`]) {
            if (fs.existsSync(file)) moves.set(file, path.posix.join(TARGET_DIR, path.posix.basename(file)));
        }
    }
}

const sourceFiles = git('ls-files', ...SEARCH_ROOTS)
    .split('\n')
    .filter((file) => /\.(ts|tsx)$/.test(file));

function resolveSpecifier(importer, specifier) {
    let base;
    if (specifier.startsWith('.')) base = path.posix.join(path.posix.dirname(importer), specifier);
    else {
        const alias = Object.keys(ALIASES).find((prefix) => specifier.startsWith(prefix));
        if (!alias) return null;
        base = ALIASES[alias] + specifier.slice(alias.length);
    }
    for (const candidate of [base, ...EXTENSIONS.map((ext) => base + ext)]) {
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
    }
    return null;
}

function newSpecifier(newImporter, newTarget, oldSpecifier) {
    const keepsExtension = EXTENSIONS.some((ext) => oldSpecifier.endsWith(ext));
    const target = keepsExtension ? newTarget : newTarget.replace(/\.(ts|tsx)$/, '');
    if (path.posix.dirname(newImporter) === path.posix.dirname(newTarget)) {
        return `./${path.posix.basename(target)}`;
    }
    return `@/${target.slice('src/'.length)}`;
}

const SPECIFIER_PATTERN =
    /((?:\bfrom\s+|\bimport\s+|\bimport\(\s*|\bvi\.(?:mock|doMock|unmock|importActual|importMock)(?:<[^>]*>)?\(\s*)(['"]))([^'"]+)\2/g;

const rewritten = [];
for (const importer of sourceFiles) {
    const original = fs.readFileSync(importer, 'utf8');
    const newImporter = moves.get(importer) ?? importer;
    const updated = original.replace(SPECIFIER_PATTERN, (match, prefix, quote, specifier) => {
        const target = resolveSpecifier(importer, specifier);
        if (!target) return match;
        const targetMoves = moves.has(target);
        const importerMoves = moves.has(importer) && specifier.startsWith('.');
        if (!targetMoves && !importerMoves) return match;
        return `${prefix}${newSpecifier(newImporter, moves.get(target) ?? target, specifier)}${quote}`;
    });
    if (updated !== original) {
        fs.writeFileSync(importer, updated);
        rewritten.push(importer);
    }
}

fs.mkdirSync(TARGET_DIR, { recursive: true });
for (const [from, to] of moves) git('mv', from, to);

console.log(`Moved ${moves.size} files into ${TARGET_DIR}.`);
console.log(`Rewrote imports in ${rewritten.length} files:`);
for (const file of rewritten) console.log(`  ${file}`);
