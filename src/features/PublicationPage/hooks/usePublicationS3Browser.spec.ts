import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadPublicationS3Level } from '@/domains/publication/publicationStorage';
import { usePublicationS3Browser } from './usePublicationS3Browser';

vi.mock('@/domains/publication/publicationStorage', () => ({ loadPublicationS3Level: vi.fn() }));

const item = (key: string, isFolder: boolean) => ({
    name: key.replace(/\/$/, '').split('/').pop() as string,
    key,
    isFolder,
    isFile: !isFolder,
});

const paths = ['project/', 'other/'];
const baseOptions = { paths, publicationId: 'pub', groupId: 'g', groupIndex: 1, isBrowsingDisabled: false };

describe('usePublicationS3Browser', () => {
    beforeEach(() => {
        vi.mocked(loadPublicationS3Level).mockReset();
        vi.mocked(loadPublicationS3Level).mockResolvedValue({
            folders: [item('project/b/', true)],
            files: [item('project/a.txt', false), item('other/leak.txt', false)],
        });
    });

    it('lists root entries and stays idle until a folder is opened', () => {
        const { result } = renderHook(() => usePublicationS3Browser(baseOptions));
        expect(result.current.rootEntries.map((entry) => entry.key)).toEqual(['other/', 'project/']);
        expect(result.current.items).toEqual([]);
        expect(loadPublicationS3Level).not.toHaveBeenCalled();
    });

    it('loads the open folder, keeps folders first and drops items outside the active root', async () => {
        const { result } = renderHook(() => usePublicationS3Browser(baseOptions));
        act(() => result.current.setCurrentFolder('project/'));
        await waitFor(() =>
            expect(result.current.items.map((entry) => entry.key)).toEqual(['project/b/', 'project/a.txt'])
        );
        expect(loadPublicationS3Level).toHaveBeenCalledWith({
            publicationId: 'pub',
            bucketName: undefined,
            group: { groupId: 'g', groupIndex: 1 },
            prefix: 'project/',
            signal: undefined,
        });
        expect(result.current.isLoading).toBe(false);
        expect(result.current.breadcrumbs).toEqual([{ label: 'project', path: 'project/' }]);
    });

    it('reports a load failure and clears the items', async () => {
        vi.mocked(loadPublicationS3Level).mockRejectedValue(new Error('boom'));
        const { result } = renderHook(() => usePublicationS3Browser(baseOptions));
        act(() => result.current.setCurrentFolder('project/'));
        await waitFor(() => expect(result.current.error).toBe('boom'));
        expect(result.current.items).toEqual([]);
    });

    it('falls back to a generic message for a non-error failure', async () => {
        vi.mocked(loadPublicationS3Level).mockRejectedValue('nope');
        const { result } = renderHook(() => usePublicationS3Browser(baseOptions));
        act(() => result.current.setCurrentFolder('project/'));
        await waitFor(() => expect(result.current.error).toBe('Failed to load dataset files'));
    });

    it('goes up one folder at a time and back to the top from the root', async () => {
        const { result } = renderHook(() => usePublicationS3Browser(baseOptions));
        act(() => result.current.setCurrentFolder('project/b/'));
        await waitFor(() => expect(result.current.isLoading).toBe(false));
        act(() => result.current.handleGoUp());
        expect(result.current.currentFolder).toBe('project/');
        act(() => result.current.handleGoUp());
        expect(result.current.currentFolder).toBe('');
    });

    it('does not load when browsing is disabled or nothing can be listed', async () => {
        const disabled = renderHook(() => usePublicationS3Browser({ ...baseOptions, isBrowsingDisabled: true }));
        act(() => disabled.result.current.setCurrentFolder('project/'));
        const noSource = renderHook(() => usePublicationS3Browser({ paths, isBrowsingDisabled: false }));
        act(() => noSource.result.current.setCurrentFolder('project/'));
        await waitFor(() => expect(disabled.result.current.currentFolder).toBe('project/'));
        expect(loadPublicationS3Level).not.toHaveBeenCalled();
    });

    it('goes back to the top when the paths change', () => {
        const { result, rerender } = renderHook((props) => usePublicationS3Browser(props), {
            initialProps: baseOptions,
        });
        act(() => result.current.setCurrentFolder('project/'));
        rerender({ ...baseOptions, paths: ['project/'] });
        expect(result.current.currentFolder).toBe('');
    });

    it('lists a level through loadLevel with the abort signal', async () => {
        const { result } = renderHook(() => usePublicationS3Browser(baseOptions));
        const signal = new AbortController().signal;
        await result.current.loadLevel('project/', signal);
        expect(loadPublicationS3Level).toHaveBeenCalledWith(expect.objectContaining({ prefix: 'project/', signal }));
    });
});
