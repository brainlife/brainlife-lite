import { act, renderHook, waitFor } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { MemoryRouter, useSearchParams } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import useS3Listing from './useS3Listing';

const { enqueueSnackbar, getS3Files } = vi.hoisted(() => ({ enqueueSnackbar: vi.fn(), getS3Files: vi.fn() }));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar }) }));
vi.mock('@/domains/taskFile/useGetS3Files', () => ({
    default: () => ({ mutateAsync: getS3Files, isPending: false }),
}));

const wrapper =
    (url: string) =>
    ({ children }: PropsWithChildren) => <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>;

const page = (names: string[], next?: string) => ({
    folders: [],
    objects: names.map((name) => ({ Name: name, Key: `data/${name}`, Size: 1, LastModified: '2024-01-01' })),
    nextContinuationToken: next,
});

function render(url = '/p') {
    return renderHook(
        () => {
            const listing = useS3Listing('proj', { name: 'My project' } as never);
            const [searchParams] = useSearchParams();
            return { ...listing, path: searchParams.get('path') };
        },
        { wrapper: wrapper(url) }
    );
}

beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

it('loads the folder named in the path and builds breadcrumbs from it', async () => {
    getS3Files.mockResolvedValue(page(['a.txt']));
    const { result } = render('/p?path=data/sub/');

    await waitFor(() => expect(result.current.s3Items.map((i) => i.name)).toEqual(['a.txt']));
    expect(getS3Files).toHaveBeenCalledWith({ projectId: 'proj', prefix: 'data/sub/', continuationToken: null });
    expect(result.current.currentPath).toBe('data/sub/');
    expect(result.current.breadcrumbItems.map((b) => [b.name, b.path])).toEqual([
        ['My project', ''],
        ['data', 'data/'],
        ['sub', 'data/sub/'],
    ]);
});

it('appends the next page when scrolled to the end and stops when there is no token', async () => {
    getS3Files.mockResolvedValueOnce(page(['a.txt'], 'tok1')).mockResolvedValueOnce(page(['b.txt']));
    const { result } = render();
    await waitFor(() => expect(result.current.s3Items).toHaveLength(1));

    act(() => result.current.handleScrollToEnd());
    await waitFor(() => expect(result.current.s3Items.map((i) => i.name)).toEqual(['a.txt', 'b.txt']));
    expect(getS3Files).toHaveBeenLastCalledWith({ projectId: 'proj', prefix: '', continuationToken: 'tok1' });

    act(() => result.current.handleScrollToEnd());
    expect(getS3Files).toHaveBeenCalledTimes(2);
});

it('opens a folder by changing the path, and a breadcrumb click goes back to its path', async () => {
    getS3Files.mockResolvedValue(page(['a.txt']));
    const { result } = render('/p?path=data/');
    await waitFor(() => expect(result.current.breadcrumbItems).toHaveLength(2));

    act(() => result.current.handleFolderOpen('data/sub/'));
    await waitFor(() => expect(result.current.path).toBe('data/sub/'));

    await waitFor(() => expect(result.current.breadcrumbItems).toHaveLength(3));
    act(() => result.current.breadcrumbItems[0].onClick?.());
    await waitFor(() => expect(result.current.path).toBe(''));
});

it('selects, unselects and clears items', async () => {
    getS3Files.mockResolvedValue(page(['a.txt', 'b.txt']));
    const { result } = render();
    await waitFor(() => expect(result.current.s3Items).toHaveLength(2));

    act(() => result.current.handleItemSelectionToggle(result.current.s3Items[1]));
    expect(result.current.selectedItems.map((i) => i.name)).toEqual(['b.txt']);
    act(() => result.current.handleItemSelectionToggle(result.current.s3Items[0]));
    expect(result.current.selectedItems).toHaveLength(2);
    act(() => result.current.handleItemSelectionToggle(result.current.s3Items[1]));
    expect(result.current.selectedItems.map((i) => i.name)).toEqual(['a.txt']);
    act(() => result.current.handleSelectionClear());
    expect(result.current.selectedItems).toEqual([]);
});

it('tells the user when loading fails', async () => {
    getS3Files.mockRejectedValue(new Error('down'));
    render();
    await waitFor(() => expect(enqueueSnackbar).toHaveBeenCalledTimes(2));
    expect(enqueueSnackbar).toHaveBeenCalledWith({
        message: 'There was an error fetching the requested files',
        variant: 'error',
    });
    expect(enqueueSnackbar).toHaveBeenCalledWith('Error loading files', {
        variant: 'error',
        key: 'load-files-error',
        preventDuplicate: true,
    });
});

it('empties the list straight away when a folder is opened or a breadcrumb is clicked', async () => {
    getS3Files.mockResolvedValue(page(['a.txt']));
    const { result } = render('/p?path=data/');
    await waitFor(() => expect(result.current.s3Items).toHaveLength(1));
    await waitFor(() => expect(result.current.breadcrumbItems).toHaveLength(2));

    getS3Files.mockReturnValue(new Promise(() => undefined));
    act(() => result.current.handleFolderOpen('data/sub/'));
    expect(result.current.s3Items).toEqual([]);
});

it('empties the list straight away on a breadcrumb click', async () => {
    getS3Files.mockResolvedValue(page(['a.txt']));
    const { result } = render('/p?path=data/');
    await waitFor(() => expect(result.current.s3Items).toHaveLength(1));
    await waitFor(() => expect(result.current.breadcrumbItems).toHaveLength(2));

    getS3Files.mockReturnValue(new Promise(() => undefined));
    act(() => result.current.breadcrumbItems[0].onClick?.());
    expect(result.current.s3Items).toEqual([]);
});
