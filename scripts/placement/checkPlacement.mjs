import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { checkFolderCaps } from './folderCaps.mjs';
import { FROZEN_FOLDERS, FROZEN_FOLDERS_FILE } from './frozenFolders.mjs';
import { findSingleFeatureFiles } from './singleFeatureFiles.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/**
 * Maps each src code file to the src files it imports, resolved the way tsc resolves them.
 * Type-only imports count.
 * @param {string} projectRoot
 * @param {string[]} codeFiles src file paths relative to projectRoot
 */
export const buildImportMap = (projectRoot, codeFiles) => {
    const configPath = path.join(projectRoot, 'tsconfig.json');
    const config = ts.parseJsonConfigFileContent(
        ts.readConfigFile(configPath, ts.sys.readFile).config,
        ts.sys,
        projectRoot
    );
    const host = ts.createCompilerHost(config.options);
    const importMap = new Map();
    for (const file of codeFiles) {
        const absolute = path.join(projectRoot, file);
        const info = ts.preProcessFile(fs.readFileSync(absolute, 'utf8'), true, true);
        const imported = new Set();
        for (const reference of info.importedFiles) {
            const resolved = ts.resolveModuleName(reference.fileName, absolute, config.options, host).resolvedModule;
            if (!resolved || resolved.isExternalLibraryImport) continue;
            const relative = path.relative(projectRoot, resolved.resolvedFileName).split(path.sep).join('/');
            if (relative.startsWith('src/')) imported.add(relative);
        }
        importMap.set(file, imported);
    }
    return importMap;
};

/** @param {string} directory absolute */
const listFiles = (directory) =>
    fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(directory, entry.name);
        return entry.isDirectory() ? listFiles(full) : [full];
    });

const main = () => {
    const files = listFiles(path.join(root, 'src')).map((file) => path.relative(root, file).split(path.sep).join('/'));
    const codeFiles = files.filter((file) => /\.tsx?$/.test(file));
    const importMap = buildImportMap(root, codeFiles);

    const errors = [
        ...findSingleFeatureFiles(codeFiles, importMap).map((hit) => hit.message),
        ...checkFolderCaps(files, FROZEN_FOLDERS, FROZEN_FOLDERS_FILE),
    ];
    errors.forEach((error) => console.error(error));
    if (errors.length > 0) {
        console.error(`\nPlacement check failed: ${errors.length} problem(s).`);
        process.exit(1);
    }
    console.log('Placement check passed.');
};

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
