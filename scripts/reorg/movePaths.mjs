import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const CODE_EXTENSIONS = ['.ts', '.tsx', '.d.ts', '.js'];
const SEARCH_ROOTS = ['src', 'tests', 'e2e'];
const ALIASES = {
    '@/': 'src/',
    '@hooks/': 'src/hooks/',
    '@models/': 'src/models/',
    '@components/': 'src/components/',
    '@features/': 'src/features/',
    '@assets/': 'src/assets/',
};
const SPECIFIER_PATTERN =
    /((?:\bfrom\s+|\bimport\s+|\bimport\(\s*|\bvi\.(?:mock|doMock|unmock|importActual|importMock)(?:<[^>]*>)?\(\s*)(['"]))([^'"]+)\2/g;

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });

export function resolveSpecifier(importer, specifier) {
    let base;
    if (specifier.startsWith('.')) base = path.posix.join(path.posix.dirname(importer), specifier);
    else if (specifier.startsWith('/src/')) base = specifier.slice(1);
    else {
        const alias = Object.keys(ALIASES).find((prefix) => specifier.startsWith(prefix));
        if (!alias) return null;
        base = ALIASES[alias] + specifier.slice(alias.length);
    }
    for (const candidate of [base, ...CODE_EXTENSIONS.map((ext) => base + ext)]) {
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
    }
    return null;
}

export function newSpecifier(newImporter, newTarget, oldSpecifier) {
    const keepsExtension = /\.(ts|tsx|js)$/.test(oldSpecifier);
    const target = keepsExtension ? newTarget : newTarget.replace(/(\.d)?\.(ts|tsx|js)$/, '');
    if (oldSpecifier.startsWith('/src/')) return `/${target}`;
    if (path.posix.dirname(newImporter) === path.posix.dirname(newTarget)) return `./${path.posix.basename(target)}`;
    if (!target.startsWith('src/')) return path.posix.relative(path.posix.dirname(newImporter), target);
    return `@/${target.slice('src/'.length)}`;
}

/** Moves each `from` file to `to` with git mv and rewrites every import, vi.mock and /src/ URL that points at it. */
export function movePaths(moves) {
    const moveMap = new Map(Object.entries(moves));
    for (const from of moveMap.keys()) {
        if (!fs.existsSync(from)) throw new Error(`Missing source file ${from}`);
    }
    const sourceFiles = git('ls-files', ...SEARCH_ROOTS)
        .split('\n')
        .filter((file) => /\.(ts|tsx)$/.test(file));

    const rewritten = [];
    for (const importer of sourceFiles) {
        const original = fs.readFileSync(importer, 'utf8');
        const newImporter = moveMap.get(importer) ?? importer;
        const updated = original.replace(SPECIFIER_PATTERN, (match, prefix, quote, specifier) => {
            const target = resolveSpecifier(importer, specifier);
            if (!target) return match;
            const importerMovesAway = moveMap.has(importer) && specifier.startsWith('.');
            if (!moveMap.has(target) && !importerMovesAway) return match;
            return `${prefix}${newSpecifier(newImporter, moveMap.get(target) ?? target, specifier)}${quote}`;
        });
        if (updated !== original) {
            fs.writeFileSync(importer, updated);
            rewritten.push(importer);
        }
    }

    for (const [from, to] of moveMap) {
        fs.mkdirSync(path.posix.dirname(to), { recursive: true });
        git('mv', from, to);
    }

    console.log(`Moved ${moveMap.size} files.`);
    console.log(`Rewrote imports in ${rewritten.length} files:`);
    for (const file of rewritten) console.log(`  ${file}`);

    const rewrittenPaths = rewritten.map((file) => moveMap.get(file) ?? file);
    if (rewrittenPaths.length > 0) {
        execFileSync('npx', ['prettier', '--write', '--log-level', 'warn', ...rewrittenPaths], { stdio: 'inherit' });
    }
}
