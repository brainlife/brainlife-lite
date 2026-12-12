import { describe, expect, it, vi } from 'vitest';
import { stagedTractSource } from './stagedTract.utils';

describe('staged tract sources', () => {
    it('discovers nested tracts, encodes paths, and skips links and unrelated files', async () => {
        const listFiles = vi
            .fn()
            .mockResolvedValueOnce([
                { filename: 'bundles', directory: true },
                { filename: 'ignore.nii.gz' },
                { filename: 'linked', directory: true, link: true },
            ])
            .mockResolvedValueOnce([{ filename: 'left tract.tck', attrs: { size: 123 } }]);
        const source = await stagedTractSource({
            taskId: 'task',
            subdir: 'output',
            apiUrl: 'https://api.example/',
            token: 'test',
            listFiles,
        });
        expect(listFiles.mock.calls).toEqual([['output'], ['output/bundles']]);
        expect(source.meshSources).toEqual([
            {
                name: 'bundles/left tract.tck',
                size: 123,
                url: 'https://api.example/task/download/task/output/bundles/left%20tract.tck?at=test',
            },
        ]);
    });
    it('reports empty collections instead of falling back to the production iframe', async () => {
        await expect(
            stagedTractSource({
                taskId: 'task',
                apiUrl: 'https://api.example/',
                token: null,
                listFiles: async () => [],
            })
        ).rejects.toThrow('No TCK');
    });
});
