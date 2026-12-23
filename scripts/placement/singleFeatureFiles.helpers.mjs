import { isMock, isSpec } from './placementFiles.helpers.mjs';

const AXIOS_CLIENTS = ['src/app/axios.config.ts', 'src/lib/plainHttp.ts'];

/** @param {string} file */
const layerOf = (file) => file.split('/')[1];

/**
 * @param {string} file
 * @param {Map<string, Set<string>>} importMap
 * @param {Set<string>} networkFiles
 */
const isBackendRoot = (file, importMap, networkFiles) =>
    layerOf(file) === 'domains' &&
    (/^(?!use[A-Z])[a-z]\w*Queries\.tsx?$/.test(file.split('/').pop()) ||
        /\.model\.tsx?$/.test(file) ||
        AXIOS_CLIENTS.some((client) => importMap.get(file)?.has(client)) ||
        networkFiles.has(file));

/**
 * Domain files that must stay in their domain: backend and network files and everything they import.
 * @param {string[]} files
 * @param {Map<string, Set<string>>} importMap
 * @param {Set<string>} networkFiles
 */
const findPinnedFiles = (files, importMap, networkFiles) => {
    const pinned = new Set();
    const pending = files.filter((file) => isBackendRoot(file, importMap, networkFiles));
    pending.forEach((file) => pinned.add(file));
    while (pending.length > 0) {
        const current = pending.pop();
        for (const imported of importMap.get(current) ?? []) {
            if (layerOf(imported) === 'domains' && !isMock(imported) && !pinned.has(imported)) {
                pinned.add(imported);
                pending.push(imported);
            }
        }
    }
    return pinned;
};

/**
 * Files in src/domains or src/composites that exactly one feature uses and nothing in src/app uses.
 * Specs and mocks are not users. `importMap` maps a src file to the src files it imports.
 * @param {string[]} files src .ts and .tsx file paths relative to the repo root
 * @param {Map<string, Set<string>>} importMap
 * @param {Set<string>} networkFiles files whose source calls the network directly
 * @returns {{ file: string, message: string }[]}
 */
export const findSingleFeatureFiles = (files, importMap, networkFiles = new Set()) => {
    const sourceFiles = files.filter((file) => !isSpec(file) && !isMock(file));
    const importers = new Map();
    for (const file of sourceFiles) {
        for (const imported of importMap.get(file) ?? []) {
            if (!importers.has(imported)) importers.set(imported, new Set());
            importers.get(imported).add(file);
        }
    }

    const findUsers = (target) => {
        const visited = new Set([target]);
        const pending = [target];
        const features = new Set();
        let usedByApp = false;
        while (pending.length > 0) {
            const current = pending.pop();
            for (const importer of importers.get(current) ?? []) {
                if (visited.has(importer)) continue;
                visited.add(importer);
                const layer = layerOf(importer);
                if (layer === 'features') features.add(importer.split('/')[2]);
                else if (layer === 'app') usedByApp = true;
                else pending.push(importer);
            }
        }
        return { features, usedByApp };
    };

    const pinned = findPinnedFiles(sourceFiles, importMap, networkFiles);
    const hits = [];
    for (const file of sourceFiles) {
        const layer = layerOf(file);
        if (layer !== 'domains' && layer !== 'composites') continue;
        if (pinned.has(file)) continue;
        const { features, usedByApp } = findUsers(file);
        if (usedByApp || features.size !== 1) continue;
        const [feature] = features;
        hits.push({
            file,
            message: `${file} is used only by features/${feature}; move it into src/features/${feature}/ (AGENTS.md: Where a new file goes, rule 1).`,
        });
    }
    return hits;
};
