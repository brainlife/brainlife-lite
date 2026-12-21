import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildImportMap } from './buildImportMap.helpers.mjs';
import { checkFolderCaps } from './folderCaps.helpers.mjs';
import { FROZEN_FOLDERS, FROZEN_FOLDERS_FILE } from './frozenFolders.mjs';
import { findSingleFeatureFiles } from './singleFeatureFiles.helpers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const listSrcFiles = () =>
    execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', 'src'], {
        cwd: root,
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
    })
        .split('\0')
        .filter((file) => file && fs.existsSync(path.join(root, file)));

const files = [...new Set(listSrcFiles())];
const codeFiles = files.filter((file) => /\.tsx?$/.test(file));
const { importMap, networkFiles } = buildImportMap(root, codeFiles);

const errors = [
    ...findSingleFeatureFiles(codeFiles, importMap, networkFiles).map((hit) => hit.message),
    ...checkFolderCaps(files, FROZEN_FOLDERS, FROZEN_FOLDERS_FILE),
];
errors.forEach((error) => console.error(error));
if (errors.length > 0) {
    console.error(`\nPlacement check failed: ${errors.length} problem(s).`);
    process.exit(1);
}
console.log('Placement check passed.');
