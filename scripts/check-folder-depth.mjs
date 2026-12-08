import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const allowlistPath = join(repoRoot, 'scripts', 'folder-depth-allowlist.txt');

const flatDirs = ['components', 'contexts', 'guards', 'hooks', 'models', 'utils'];
const featureSubDirs = ['components', 'hooks', 'contexts'];
const fixtureDirs = ['__mocks__', '__fixtures__', 'fixtures', 'mocks'];

const allowlistHeader = [
    '# Files that predate the folder shapes in AGENTS.md "Folder structure".',
    '# This list only shrinks. When you move or delete a file, remove its line.',
    '# Never add new paths here.',
];

export function isAllowedPath(path) {
    const segments = path.split('/');
    if (segments[0] !== 'src') return false;
    if (segments.some((segment) => fixtureDirs.includes(segment))) return true;
    if (segments[1] === 'assets') return true;

    const depth = segments.length;
    if (depth === 2) return true;
    if (depth === 3 && flatDirs.includes(segments[1])) return true;
    if (segments[1] === 'components' && depth === 4) return true;
    if (segments[1] === 'features') {
        if (depth === 4) return true;
        if (depth === 5 && featureSubDirs.includes(segments[3])) return true;
    }
    return false;
}

function listSourceFiles() {
    const output = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'src'], {
        cwd: repoRoot,
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
    });
    return [...new Set(output.split('\n').filter(Boolean))].filter((path) => existsSync(join(repoRoot, path)));
}

function readAllowlist() {
    if (!existsSync(allowlistPath)) return [];
    return readFileSync(allowlistPath, 'utf8')
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith('#'));
}

function main() {
    const files = listSourceFiles();

    if (process.argv.includes('--write-allowlist')) {
        const offenders = files.filter((path) => !isAllowedPath(path)).sort();
        writeFileSync(allowlistPath, [...allowlistHeader, ...offenders].join('\n') + '\n');
        console.log(`wrote ${offenders.length} entries to scripts/folder-depth-allowlist.txt`);
        return;
    }

    const allowlist = readAllowlist();
    const grandfathered = new Set(allowlist);
    const failures = [];

    for (const path of files) {
        if (!isAllowedPath(path) && !grandfathered.has(path)) {
            failures.push(`${path}  not an allowed folder shape (see AGENTS.md "Folder structure")`);
        }
    }
    for (const path of allowlist) {
        if (!existsSync(join(repoRoot, path))) {
            failures.push(`${path}  stale allowlist entry, remove it`);
        }
    }

    if (failures.length > 0) {
        console.error(failures.join('\n'));
        process.exit(1);
    }
    console.log(`folder depth: ok (${files.length} files, ${allowlist.length} grandfathered)`);
}

main();
