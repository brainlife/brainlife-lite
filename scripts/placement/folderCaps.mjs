export const FOLDER_CAP = 30;
const NON_SECTION_FOLDERS = new Set(['components', 'hooks', 'contexts']);

/** @param {string} file */
const isCounted = (file) => !/\.(spec|test)\.[^/]*$/.test(file) && !/(^|\/)__(mocks|fixtures)__\//.test(file);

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
 * @param {Record<string, number>} frozen over-cap folders and their allowed counts
 * @param {string} frozenFile where the frozen list lives, named in the messages
 * @returns {string[]} error messages
 */
export const checkFolderCaps = (files, frozen, frozenFile) => {
    const counts = countFolderFiles(files);
    const errors = [];
    for (const [folder, count] of counts) {
        const frozenCount = frozen[folder];
        if (frozenCount === undefined) {
            if (count > FOLDER_CAP) {
                errors.push(
                    `${folder} has ${count} files, over the cap of ${FOLDER_CAP}; split it sideways into a sibling feature or domain, or move files into a section (AGENTS.md: Folder structure).`
                );
            }
        } else if (count > frozenCount) {
            errors.push(
                `${folder} has ${count} files, over its frozen count of ${frozenCount}; split it sideways into a sibling feature or domain, or move files into a section (AGENTS.md: Folder structure).`
            );
        } else if (count <= FOLDER_CAP) {
            errors.push(
                `${folder} has ${count} files, at or under the cap of ${FOLDER_CAP}; delete its entry in ${frozenFile}.`
            );
        } else if (count < frozenCount) {
            errors.push(
                `${folder} has ${count} files, below its frozen count of ${frozenCount}; lower its entry to ${count} in ${frozenFile}.`
            );
        }
    }
    for (const folder of Object.keys(frozen)) {
        if (!counts.has(folder)) {
            errors.push(`${folder} is in the frozen list but has no files; delete its entry in ${frozenFile}.`);
        }
    }
    return errors;
};
