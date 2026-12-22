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

    it('lists the group at index 0 when no index is given', async () => {
        const { result } = renderHook(() =>
            usePublicationS3Browser({ paths, publicationId: 'pub', groupId: 'g', isBrowsingDisabled: false })
        );
        await result.current.loadLevel('project/');
        expect(loadPublicationS3Level).toHaveBeenCalledWith(
            expect.objectContaining({ group: { groupId: 'g', groupIndex: 0 } })
        );
    });

    it('does not treat a file root as a folder to browse', async () => {
        vi.mocked(loadPublicationS3Level).mockResolvedValue({
            folders: [],
            files: [item('data.txt/x.txt', false)],
        });
        const fileRootOptions = { ...baseOptions, paths: ['data.txt'] };
        const { result } = renderHook(() => usePublicationS3Browser(fileRootOptions));
        act(() => result.current.setCurrentFolder('data.txt/'));
        await waitFor(() => expect(loadPublicationS3Level).toHaveBeenCalled());
        await waitFor(() => expect(result.current.isLoading).toBe(false));
        expect(result.current.items).toEqual([]);
        expect(result.current.breadcrumbs).toEqual([]);
    });

    it('clears the items when browsing gets disabled', async () => {
        const { result, rerender } = renderHook((props) => usePublicationS3Browser(props), {
            initialProps: baseOptions,
        });
        act(() => result.current.setCurrentFolder('project/'));
        await waitFor(() => expect(result.current.items).not.toEqual([]));
        rerender({ ...baseOptions, isBrowsingDisabled: true });
        await waitFor(() => expect(result.current.items).toEqual([]));
    });

    it('sorts folders and files by name, folders first', async () => {
        vi.mocked(loadPublicationS3Level).mockResolvedValue({
            folders: [item('project/z/', true), item('project/b/', true)],
            files: [item('project/y.txt', false), item('project/c.txt', false)],
        });
        const { result } = renderHook(() => usePublicationS3Browser(baseOptions));
        act(() => result.current.setCurrentFolder('project/'));
        await waitFor(() =>
            expect(result.current.items.map((entry) => entry.key)).toEqual([
                'project/b/',
                'project/z/',
                'project/c.txt',
                'project/y.txt',
            ])
        );
    });

    it('ignores a slow answer for a folder that is no longer open', async () => {
        let resolveStale: (level: { folders: never[]; files: ReturnType<typeof item>[] }) => void = () => {};
        vi.mocked(loadPublicationS3Level)
            .mockImplementationOnce(() => new Promise((resolve) => (resolveStale = resolve)))
            .mockResolvedValueOnce({ folders: [], files: [item('other/new.txt', false)] });
        const { result } = renderHook(() => usePublicationS3Browser(baseOptions));
        act(() => result.current.setCurrentFolder('project/'));
        await waitFor(() => expect(loadPublicationS3Level).toHaveBeenCalledTimes(1));
        act(() => result.current.setCurrentFolder('other/'));
        await waitFor(() => expect(result.current.items.map((entry) => entry.key)).toEqual(['other/new.txt']));
        await act(async () => resolveStale({ folders: [], files: [item('project/old.txt', false)] }));
        expect(result.current.items.map((entry) => entry.key)).toEqual(['other/new.txt']);
    });

    it('clears the items of the previous folder when the next one fails', async () => {
        vi.mocked(loadPublicationS3Level)
            .mockResolvedValueOnce({ folders: [], files: [item('project/a.txt', false)] })
            .mockRejectedValueOnce(new Error('boom'));
        const { result } = renderHook(() => usePublicationS3Browser(baseOptions));
        act(() => result.current.setCurrentFolder('project/'));
        await waitFor(() => expect(result.current.items).toHaveLength(1));
        act(() => result.current.setCurrentFolder('project/b/'));
        await waitFor(() => expect(result.current.error).toBe('boom'));
        expect(result.current.items).toEqual([]);
    });

    it('clears an earlier error when the next folder loads', async () => {
        vi.mocked(loadPublicationS3Level)
            .mockRejectedValueOnce(new Error('boom'))
            .mockResolvedValueOnce({ folders: [], files: [item('project/a.txt', false)] });
        const { result } = renderHook(() => usePublicationS3Browser(baseOptions));
        act(() => result.current.setCurrentFolder('project/'));
        await waitFor(() => expect(result.current.error).toBe('boom'));
        act(() => result.current.setCurrentFolder('project/b/'));
        await waitFor(() => expect(result.current.items).toHaveLength(1));
        expect(result.current.error).toBeNull();
    });
});
