import fs from 'node:fs';
import path from 'node:path';
import { movePaths } from './movePaths.mjs';

const SOURCE_DIRS = ['src/hooks', 'src/models', 'src/utils', 'src/features/Assistant/hooks'];
const EXTENSIONS = ['.ts', '.tsx'];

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

export function moveFiles(filesByTargetDir) {
    movePaths(Object.fromEntries(planMoves(filesByTargetDir)));
}
