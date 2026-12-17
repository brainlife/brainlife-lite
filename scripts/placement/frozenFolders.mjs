// Folders that were already over the 30-file cap when the cap check was added. Each is frozen at its count
// at that time: it may shrink but not grow. The check fails when an entry's count drops (lower the number)
// or reaches 30 (delete the entry), so this list only ever gets shorter. Do not add entries.
export const FROZEN_FOLDERS_FILE = 'scripts/placement/frozenFolders.mjs';

export const FROZEN_FOLDERS = {
    'src/domains/task': 53,
    'src/domains/assistant': 36,
    'src/features/PublicationPage': 35,
    'src/features/Datatypes': 33,
};
