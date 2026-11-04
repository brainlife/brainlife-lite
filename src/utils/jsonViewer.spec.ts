import { describe, expect, it } from 'vitest';
import { isJsonViewerFile, jsonTaskFiles } from './jsonViewer';

describe('JSON file discovery', () => {
    it('uses datatype file IDs to resolve overrides and ignores directory definitions', () => {
        expect(
            jsonTaskFiles(
                {
                    files: [
                        { id: 'stats', filename: 'statistics.json', required: true },
                        { id: 'labels', filename: 'labels.jsonld', required: false },
                        { id: 'image', filename: 'image.nii.gz', required: true },
                        { id: 'folder', dirname: 'folder.json', required: false },
                    ],
                },
                { stats: 'custom/output.json', image: 'image.nii.gz', extra: 'more.json' }
            )
        ).toEqual(['custom/output.json', 'labels.jsonld', 'more.json']);
    });
    it('recognizes JSON URLs with signed query strings and de-duplicates mappings', () => {
        expect(isJsonViewerFile('https://storage.example/STATS.JSON?signature=123')).toBe(true);
        expect(jsonTaskFiles(undefined, { first: 'stats.json', second: 'stats.json', image: 'a.nii' })).toEqual([
            'stats.json',
        ]);
        expect(jsonTaskFiles()).toEqual([]);
    });
});
