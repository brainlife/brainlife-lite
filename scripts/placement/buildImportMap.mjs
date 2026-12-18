import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const NETWORK_CALL = /\bfetch\(|new WebSocket\(|new EventSource\(/;

/**
 * Maps each src code file to the src files it imports, resolved the way tsc resolves them (type-only imports
 * count), and lists the files whose source calls the network directly.
 * @param {string} projectRoot
 * @param {string[]} codeFiles src file paths relative to projectRoot
 * @returns {{ importMap: Map<string, Set<string>>, networkFiles: Set<string> }}
 */
export const buildImportMap = (projectRoot, codeFiles) => {
    const config = ts.parseJsonConfigFileContent(
        ts.readConfigFile(path.join(projectRoot, 'tsconfig.json'), ts.sys.readFile).config,
        ts.sys,
        projectRoot
    );
    if (config.errors.length > 0) {
        const details = config.errors.map((error) => ts.flattenDiagnosticMessageText(error.messageText, '\n'));
        throw new Error(`Could not read tsconfig.json: ${details.join('; ')}`);
    }
    const host = ts.createCompilerHost(config.options);
    const importMap = new Map();
    const networkFiles = new Set();
    for (const file of codeFiles) {
        const absolute = path.join(projectRoot, file);
        const source = fs.readFileSync(absolute, 'utf8');
        if (NETWORK_CALL.test(source)) networkFiles.add(file);
        const imported = new Set();
        for (const reference of ts.preProcessFile(source, true, true).importedFiles) {
            const resolved = ts.resolveModuleName(reference.fileName, absolute, config.options, host).resolvedModule;
            if (!resolved || resolved.isExternalLibraryImport) continue;
            const relative = path.relative(projectRoot, resolved.resolvedFileName).split(path.sep).join('/');
            if (relative.startsWith('src/')) imported.add(relative);
        }
        importMap.set(file, imported);
    }
    return { importMap, networkFiles };
};
