import { isSpec } from './placementFiles.helpers.mjs';

const FOLDER_CAP = 30;
const SPLIT_FIX =
    'split it sideways into a sibling feature or domain, or move files into a section (AGENTS.md: Folder structure).';
const NON_SECTION_FOLDERS = new Set(['components', 'hooks', 'contexts']);

/** @param {string} file */
const isCounted = (file) => !isSpec(file) && !/(^|\/)__(mocks|fixtures|snapshots)__\//.test(file);

/**
 * The folder a file counts towards: its domain, its feature, or its feature's section.
 * @param {string} file
 * @returns {string | null}
 */
const folderOf = (file) => {
    const parts = file.split('/');
    if (parts[0] !== 'src' || parts.length < 4) return null;
    if (parts[1] === 'domains') return `src/domains/${parts[2]}`;
    if (parts[1] !== 'features') return null;
    const isSection = parts.length > 4 && /^[A-Z]/.test(parts[3]) && !NON_SECTION_FOLDERS.has(parts[3]);
    return isSection ? `src/features/${parts[2]}/${parts[3]}` : `src/features/${parts[2]}`;
};

/**
 * @param {string[]} files every file under src, relative to the repo root
 * @returns {Map<string, number>}
 */
export const countFolderFiles = (files) => {
    const counts = new Map();
    for (const file of files) {
        if (!isCounted(file)) continue;
        const folder = folderOf(file);
        if (folder) counts.set(folder, (counts.get(folder) ?? 0) + 1);
    }
    return counts;
};

/**
 * @param {string[]} files every file under src, relative to the repo root
 * @returns {string[]} error messages
 */
export const checkFolderCaps = (files) => {
    const errors = [];
    for (const [folder, count] of countFolderFiles(files)) {
        if (count > FOLDER_CAP) {
            errors.push(`${folder} has ${count} files, over the cap of ${FOLDER_CAP}; ${SPLIT_FIX}`);
        }
    }
    return errors;
};
