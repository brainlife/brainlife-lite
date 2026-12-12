import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SOURCE_DIRS = ['src/hooks', 'src/models', 'src/utils', 'src/features/Assistant/hooks'];
const EXTENSIONS = ['.ts', '.tsx'];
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

function findSource(name) {
    const matches = SOURCE_DIRS.flatMap((dir) => EXTENSIONS.map((ext) => `${dir}/${name}${ext}`)).filter((file) =>
        fs.existsSync(file)
    );
    if (matches.length !== 1) throw new Error(`Expected one source file for ${name}, found ${matches.length}`);
    return matches[0];
}

function planMoves(filesByTargetDir) {
    const moves = new Map();
    for (const [targetDir, names] of Object.entries(filesByTargetDir)) {
        for (const name of names) {
            const source = findSource(name);
            const stem = source.slice(0, -path.posix.extname(source).length);
            const specs = EXTENSIONS.map((ext) => `${stem}.spec${ext}`);
            for (const file of [source, ...specs]) {
                if (fs.existsSync(file)) moves.set(file, path.posix.join(targetDir, path.posix.basename(file)));
            }
        }
    }
    return moves;
}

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
    if (!target.startsWith('src/')) return path.posix.relative(path.posix.dirname(newImporter), target);
    return `@/${target.slice('src/'.length)}`;
}

export function moveFiles(filesByTargetDir) {
    const moves = planMoves(filesByTargetDir);
    const sourceFiles = git('ls-files', ...SEARCH_ROOTS)
        .split('\n')
        .filter((file) => /\.(ts|tsx)$/.test(file));

    const rewritten = [];
    for (const importer of sourceFiles) {
        const original = fs.readFileSync(importer, 'utf8');
        const newImporter = moves.get(importer) ?? importer;
        const updated = original.replace(SPECIFIER_PATTERN, (match, prefix, quote, specifier) => {
            const target = resolveSpecifier(importer, specifier);
            if (!target) return match;
            const importerMovesAway = moves.has(importer) && specifier.startsWith('.');
            if (!moves.has(target) && !importerMovesAway) return match;
            return `${prefix}${newSpecifier(newImporter, moves.get(target) ?? target, specifier)}${quote}`;
        });
        if (updated !== original) {
            fs.writeFileSync(importer, updated);
            rewritten.push(importer);
        }
    }

    for (const [from, to] of moves) {
        fs.mkdirSync(path.posix.dirname(to), { recursive: true });
        git('mv', from, to);
    }

    console.log(`Moved ${moves.size} files.`);
    console.log(`Rewrote imports in ${rewritten.length} files:`);
    for (const file of rewritten) console.log(`  ${file}`);

    const rewrittenPaths = rewritten.map((file) => moves.get(file) ?? file);
    if (rewrittenPaths.length > 0) {
        execFileSync('npx', ['prettier', '--write', '--log-level', 'warn', ...rewrittenPaths], { stdio: 'inherit' });
    }
}
