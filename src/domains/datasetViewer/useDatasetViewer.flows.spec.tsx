import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { IDataset } from '@/domains/dataset/Dataset.model';
import type { ITask } from '@/domains/instance/Instance.model';
import { useEffect } from 'react';
import useDatasetViewer from './useDatasetViewer';

const mocks = vi.hoisted(() => ({
    useQuery: vi.fn(),
    findTasks: vi.fn(),
    resolveViewer: vi.fn(),
    taskJsonFiles: vi.fn(),
    stagedNiiVue: vi.fn(),
    pending: { staged: false, tasks: false, stage: false, taskFiles: false, instance: false },
    datatypeLoading: false,
}));
vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@tanstack/react-query')>()),
    useQuery: mocks.useQuery,
    useQueryClient: () => ({ fetchQuery: vi.fn() }),
}));
vi.mock('@/domains/datatype/useGetDataTypeById', () => ({
    default: () => ({ data: undefined, isLoading: mocks.datatypeLoading }),
}));
vi.mock('@/domains/dataset/useGetStagedTaskByDatasetIdImperative', () => ({
    default: () => ({ mutateAsync: vi.fn(), isPending: mocks.pending.staged }),
}));
vi.mock('@/domains/task/useGetTasksImperative', () => ({
    default: () => ({ mutateAsync: mocks.findTasks, isPending: mocks.pending.tasks }),
}));
vi.mock('@/domains/dataset/useStageData', () => ({
    default: () => ({ mutateAsync: vi.fn(), isPending: mocks.pending.stage }),
}));
vi.mock('@/domains/taskFile/useGetTaskFilesByTaskIdImperative', () => ({
    default: () => ({ mutateAsync: vi.fn(), isPending: mocks.pending.taskFiles }),
}));
vi.mock('@/domains/instance/useCreateInstance', () => ({
    default: () => ({ mutateAsync: vi.fn(), isPending: mocks.pending.instance }),
}));
vi.mock('./datasetViewerSources', async (importOriginal) => ({
    ...(await importOriginal<typeof import('./datasetViewerSources')>()),
    resolveViewerForDataset: mocks.resolveViewer,
    taskJsonFiles: mocks.taskJsonFiles,
    stagedNiiVue: mocks.stagedNiiVue,
}));

const viewerOption = { _id: 'papaya', ui: 'papaya', name: 'Papaya' };
const comparable = (id: string, extra: Partial<IDataset> = {}) =>
    ({ _id: id, project: 'project', datatype: 'dt', meta: { subject: '01' }, ...extra }) as IDataset;
const [datasetA, datasetB, datasetC, datasetD, datasetE] = ['A', 'B', 'C', 'D', 'E'].map((id) => comparable(id));
const bossDB = (id: string, channel: string) =>
    comparable(id, {
        storage: 'external',
        storage_config: {
            provider: 'bossdb',
            locator: { collection: 'col', experiment: 'exp', channel },
            access: { cloudpath: `s3://bossdb/col/exp/${channel}` },
            channel: { type: 'image' },
        },
    } as unknown as Partial<IDataset>);

function deferred<T>() {
    let resolve!: (value: T) => void;
    let reject!: (error: unknown) => void;
    const promise = new Promise<T>((res, rej) => {
        resolve = res;
        reject = rej;
    });
    return { promise, resolve, reject };
}

function renderCompareViewer(availableDatasets = [datasetB, datasetC, datasetD, datasetE]) {
    return renderHook(() => useDatasetViewer({ dataset: datasetA, availableDatasets }));
}

async function openViewer(result: { current: ReturnType<typeof useDatasetViewer> }) {
    act(() => result.current.handleVisualizerOptionClick(viewerOption));
    await waitFor(() => expect(result.current.viewerFrames.A?.loading).toBe(false));
}

async function toggle(result: { current: ReturnType<typeof useDatasetViewer> }, dataset: IDataset) {
    await act(async () => {
        await result.current.handleToggleDatasetFromSidebar(dataset);
    });
}

beforeEach(() => {
    mocks.useQuery.mockReturnValue({ data: undefined });
    mocks.resolveViewer.mockImplementation(async (_deps, target: IDataset) => ({
        path: `https://viewer.example/${target._id}`,
    }));
    mocks.stagedNiiVue.mockResolvedValue(null);
    mocks.findTasks.mockResolvedValue([{ _id: 'task' }]);
});
afterEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
    Object.assign(mocks.pending, { staged: false, tasks: false, stage: false, taskFiles: false, instance: false });
    mocks.datatypeLoading = false;
});

describe('useDatasetViewer sidebar comparison', () => {
    it('ignores sidebar toggles before a viewer is chosen', async () => {
        const { result } = renderCompareViewer();

        await toggle(result, datasetB);

        expect(result.current.selectedDatasetIds).toEqual(['A']);
        expect(mocks.resolveViewer).not.toHaveBeenCalled();
    });

    it('adds a dataset as the active one and opens its frame', async () => {
        const { result } = renderCompareViewer();
        await openViewer(result);

        await toggle(result, datasetB);

        expect(result.current.selectedDatasetIds).toEqual(['A', 'B']);
        expect(result.current.selectedDataset).toBe(datasetB);
        expect(mocks.resolveViewer).toHaveBeenLastCalledWith(expect.anything(), datasetB, viewerOption);
        expect(result.current.viewerFrames.B).toMatchObject({ path: 'https://viewer.example/B', loading: false });
    });

    it('removes a dataset but refuses to remove the last one', async () => {
        const { result } = renderCompareViewer();
        await openViewer(result);
        await toggle(result, datasetB);

        await toggle(result, datasetA);
        expect(result.current.selectedDatasetIds).toEqual(['B']);

        await toggle(result, datasetB);
        expect(result.current.selectedDatasetIds).toEqual(['B']);
    });

    it('falls back to the next selected dataset only when the active one is removed', async () => {
        const { result } = renderCompareViewer();
        await openViewer(result);
        await toggle(result, datasetB);
        await toggle(result, datasetC);

        await toggle(result, datasetB);
        expect(result.current.selectedDatasetIds).toEqual(['A', 'C']);
        expect(result.current.selectedDataset).toBe(datasetC);

        await toggle(result, datasetC);
        expect(result.current.selectedDatasetIds).toEqual(['A']);
        expect(result.current.selectedDataset).toBe(datasetA);
    });

    it('caps the comparison at four datasets', async () => {
        const { result } = renderCompareViewer();
        await openViewer(result);
        await toggle(result, datasetB);
        await toggle(result, datasetC);
        await toggle(result, datasetD);

        await toggle(result, datasetE);

        expect(result.current.selectedDatasetIds).toEqual(['A', 'B', 'C', 'D']);
        expect(result.current.selectedDataset).toBe(datasetD);
        expect(mocks.resolveViewer).not.toHaveBeenCalledWith(expect.anything(), datasetE, viewerOption);
    });

    it('does not reopen a frame that already has a path when a dataset is added back', async () => {
        const { result } = renderCompareViewer();
        await openViewer(result);
        await toggle(result, datasetB);
        await toggle(result, datasetB);

        await toggle(result, datasetB);

        expect(result.current.selectedDatasetIds).toEqual(['A', 'B']);
        expect(mocks.resolveViewer.mock.calls.filter(([, target]) => target === datasetB)).toHaveLength(1);
    });

    it('does not reopen a frame that is still loading when a dataset is added back', async () => {
        const { result } = renderCompareViewer();
        await openViewer(result);
        const pendingB = deferred<{ path: string }>();
        mocks.resolveViewer.mockReturnValueOnce(pendingB.promise);
        act(() => void result.current.handleToggleDatasetFromSidebar(datasetB));
        await toggle(result, datasetB);

        await toggle(result, datasetB);

        expect(result.current.viewerFrames.B.loading).toBe(true);
        expect(mocks.resolveViewer.mock.calls.filter(([, target]) => target === datasetB)).toHaveLength(1);
        await act(async () => pendingB.resolve({ path: 'https://viewer.example/B' }));
    });

    it('turns presentation mode on at four panels and off below three, with a dense view from three', async () => {
        const { result } = renderCompareViewer();
        await openViewer(result);
        await toggle(result, datasetB);
        expect(result.current.isDenseCompareView).toBe(false);
        await toggle(result, datasetC);
        expect(result.current.isDenseCompareView).toBe(true);
        expect(result.current.isPresentationMode).toBe(false);

        await toggle(result, datasetD);
        expect(result.current.isPresentationMode).toBe(true);

        await toggle(result, datasetD);
        expect(result.current.panelCount).toBe(3);
        expect(result.current.isPresentationMode).toBe(true);

        await toggle(result, datasetC);
        expect(result.current.isDenseCompareView).toBe(false);
        expect(result.current.isPresentationMode).toBe(false);
    });

    it('leaves focus mode on escape instead of closing the viewer', async () => {
        const { result } = renderCompareViewer();
        await openViewer(result);
        await toggle(result, datasetB);
        act(() => result.current.handlePanelFocusToggle('B'));

        act(() => result.current.handleViewerModalClose({}, 'escapeKeyDown'));

        expect(result.current.focusedDatasetId).toBeNull();
        expect(result.current.viewerModal.isOpen).toBe(true);
        expect(result.current.viewerFrames.B.path).toBe('https://viewer.example/B');
    });
});

describe('useDatasetViewer primary path', () => {
    it('prefers the first selected frame over the latest modal path', async () => {
        const open = vi.spyOn(window, 'open').mockReturnValue(null);
        const { result } = renderCompareViewer();

        act(() => result.current.handleOpenInNewWindow());
        expect(open).not.toHaveBeenCalled();

        await openViewer(result);
        await toggle(result, datasetB);

        expect(result.current.viewerModal.path).toBe('https://viewer.example/B');
        expect(result.current.primaryModalPath).toBe('https://viewer.example/A');
        act(() => result.current.handleOpenInNewWindow());
        expect(open).toHaveBeenCalledWith('https://viewer.example/A', '_blank', 'noopener,noreferrer');
    });

    it('prefers a BossDB overlay over the frame paths', async () => {
        const channelA = bossDB('A', 'em');
        const channelB = bossDB('B', 'seg');
        const { result } = renderHook(() => useDatasetViewer({ dataset: channelA, availableDatasets: [channelB] }));
        await openViewer(result);
        expect(result.current.bossDBOverlayPath).toBeNull();

        await toggle(result, channelB);

        expect(result.current.bossDBOverlayPath).toContain('neuroglancer');
        expect(result.current.primaryModalPath).toBe(result.current.bossDBOverlayPath);
    });

    it('falls back to the modal path when no dataset is selected', async () => {
        const runConfigs = { task: { _id: 'task' } as ITask, output: { id: 'out', subdir: 'out' } as never };
        const { result } = renderHook(() => useDatasetViewer({ runConfigs, openInModal: true }));

        act(() => result.current.handleVisualizerOptionClick(viewerOption));

        await waitFor(() => expect(result.current.viewerModal.path).toContain('/view/task/papaya/'));
        expect(result.current.primaryModalPath).toBe(result.current.viewerModal.path);
    });

    it('opens a run output in a named popup window when not in a modal', async () => {
        const open = vi.spyOn(window, 'open').mockReturnValue(null);
        const runConfigs = { task: { _id: 'task' } as ITask, output: { id: 'out', subdir: 'out' } as never };
        const { result } = renderHook(() => useDatasetViewer({ runConfigs }));

        act(() => result.current.handleVisualizerOptionClick(viewerOption));

        await waitFor(() => expect(open).toHaveBeenCalled());
        expect(open).toHaveBeenCalledWith(
            expect.stringContaining('/view/task/papaya/'),
            'task.out.papaya',
            'width=1200,height=800,menubar=no'
        );
        expect(result.current.viewerModal.path).toBe('');
    });
});

describe('useDatasetViewer root dataset', () => {
    it('resets the comparison when the root dataset changes, but not for the same id', async () => {
        const { result, rerender } = renderHook(({ dataset }) => useDatasetViewer({ dataset }), {
            initialProps: { dataset: datasetA },
        });
        await openViewer(result);
        act(() => result.current.handleSidebarToggle());

        rerender({ dataset: { ...datasetA } });
        expect(result.current.showSidebar).toBe(false);
        expect(result.current.viewerFrames.A).toBeDefined();

        rerender({ dataset: datasetB });
        expect(result.current.showSidebar).toBe(true);
        expect(result.current.selectedDatasetIds).toEqual(['B']);
        expect(result.current.selectedDataset).toBe(datasetB);
        expect(result.current.viewerFrames).toEqual({});
    });

    it('never shows the old comparison for a new root dataset, or four panels outside presentation mode', async () => {
        const committed: { selectedIds: string[]; panelCount: number; presentation: boolean }[] = [];
        const { result, rerender } = renderHook(
            ({ dataset }) => {
                const viewer = useDatasetViewer({
                    dataset,
                    availableDatasets: [datasetB, datasetC, datasetD, datasetE],
                });
                useEffect(() => {
                    committed.push({
                        selectedIds: viewer.selectedDatasetIds,
                        panelCount: viewer.panelCount,
                        presentation: viewer.isPresentationMode,
                    });
                });
                return viewer;
            },
            { initialProps: { dataset: datasetA } }
        );
        await openViewer(result);
        await toggle(result, datasetB);
        await toggle(result, datasetC);
        await toggle(result, datasetD);
        expect(committed.filter((entry) => entry.panelCount >= 4 && !entry.presentation)).toEqual([]);
        expect(result.current.isPresentationMode).toBe(true);

        committed.length = 0;
        rerender({ dataset: datasetB });
        expect(committed.length).toBeGreaterThan(0);
        expect(committed.filter((entry) => entry.selectedIds.join() !== 'B')).toEqual([]);
        expect(result.current.isPresentationMode).toBe(false);
    });

    it('keeps datasets from an earlier list and adds the new ones on the same render the list changes', async () => {
        const committedRenderedIds: string[][] = [];
        const { result, rerender } = renderHook(
            ({ availableDatasets }) => {
                const viewer = useDatasetViewer({ dataset: datasetA, availableDatasets });
                useEffect(() => {
                    committedRenderedIds.push([...viewer.renderedDatasetIds].sort());
                });
                return viewer;
            },
            { initialProps: { availableDatasets: [datasetB, datasetC] } }
        );
        await openViewer(result);
        expect(result.current.renderedDatasetIds).toEqual(expect.arrayContaining(['A', 'B', 'C']));

        committedRenderedIds.length = 0;
        rerender({ availableDatasets: [datasetD, datasetE] });
        expect(committedRenderedIds.length).toBeGreaterThan(0);
        expect(committedRenderedIds.filter((ids) => ids.join() !== 'A,B,C,D,E')).toEqual([]);
    });

    it('keeps the same cache when a new list brings no new datasets', async () => {
        const { result, rerender } = renderHook(
            ({ availableDatasets }) => useDatasetViewer({ dataset: datasetA, availableDatasets }),
            { initialProps: { availableDatasets: [datasetB, datasetC] } }
        );
        await openViewer(result);
        const renderedIdsBefore = result.current.renderedDatasetIds;

        rerender({ availableDatasets: [datasetB] });
        expect(result.current.compatibleDatasets.map((item) => item._id)).toEqual(['B', 'A']);
        expect(result.current.renderedDatasetIds).toBe(renderedIdsBefore);
    });

    it('refills the cache from the current list when the root dataset changes', async () => {
        const { result, rerender } = renderHook(
            ({ dataset }) => useDatasetViewer({ dataset, availableDatasets: [datasetA, datasetB, datasetC] }),
            { initialProps: { dataset: datasetA } }
        );
        await openViewer(result);
        expect([...result.current.renderedDatasetIds].sort()).toEqual(['A', 'B', 'C']);

        rerender({ dataset: datasetB });
        expect([...result.current.renderedDatasetIds].sort()).toEqual(['A', 'B', 'C']);
    });

    it('runs the viewer-compatible query only once a viewer is chosen', async () => {
        const { result } = renderCompareViewer();
        const compatibleQueryEnabled = () =>
            mocks.useQuery.mock.calls
                .map(([options]) => options)
                .filter((options) => 'enabled' in options)
                .at(-1)?.enabled;
        expect(compatibleQueryEnabled()).toBe(false);

        await openViewer(result);

        expect(compatibleQueryEnabled()).toBe(true);
    });
});

describe('useDatasetViewer stale requests', () => {
    const awsTask = { _id: 'task', aws_job_id: 'job' } as ITask;
    const runConfigs = { task: awsTask, output: { id: 'out', subdir: 'out' } as never };

    it('shows JSON files that resolve while the viewer is open', async () => {
        mocks.taskJsonFiles.mockResolvedValue([{ name: 'a.json', url: 'https://a' }]);
        const { result } = renderHook(() => useDatasetViewer({ runConfigs }));

        act(() => result.current.handleVisualizerOptionClick({ _id: 'json', ui: 'json', name: 'JSON' }));

        await waitFor(() => expect(result.current.directJson).toEqual([{ name: 'a.json', url: 'https://a' }]));
    });

    it('drops JSON files that resolve after the viewer closed', async () => {
        const pendingJson = deferred<{ name: string; url: string }[]>();
        mocks.taskJsonFiles.mockReturnValue(pendingJson.promise);
        const { result } = renderHook(() => useDatasetViewer({ runConfigs }));
        act(() => result.current.handleVisualizerOptionClick({ _id: 'json', ui: 'json', name: 'JSON' }));
        await waitFor(() => expect(mocks.taskJsonFiles).toHaveBeenCalled());

        act(() => result.current.closeViewerModal());
        await act(async () => pendingJson.resolve([{ name: 'a.json', url: 'https://a' }]));

        expect(result.current.directJson).toBeUndefined();
        expect(result.current.viewerModal.isOpen).toBe(false);
    });

    it('drops a NiiVue source that resolves after the viewer closed', async () => {
        const pendingNiiVue = deferred<{ fileUrl: string; fileName: string }>();
        mocks.stagedNiiVue.mockReturnValue(pendingNiiVue.promise);
        const { result } = renderHook(() => useDatasetViewer({ runConfigs }));
        act(() => result.current.handleVisualizerOptionClick({ _id: 'niivue', ui: 'niivue', name: 'Niivue' }));
        await waitFor(() => expect(mocks.stagedNiiVue).toHaveBeenCalled());

        act(() => result.current.closeViewerModal());
        await act(async () => pendingNiiVue.resolve({ fileUrl: 'https://a.nii', fileName: 'a.nii' }));

        expect(result.current.directTaskNiiVue).toBeUndefined();
        expect(result.current.viewerModal.isOpen).toBe(false);
    });

    it('drops a NiiVue load error that arrives after the viewer closed', async () => {
        const pendingNiiVue = deferred<null>();
        mocks.stagedNiiVue.mockReturnValue(pendingNiiVue.promise);
        const { result } = renderHook(() => useDatasetViewer({ runConfigs }));
        act(() => result.current.handleVisualizerOptionClick({ _id: 'niivue', ui: 'niivue', name: 'Niivue' }));
        await waitFor(() => expect(mocks.stagedNiiVue).toHaveBeenCalled());

        act(() => result.current.closeViewerModal());
        await act(async () => pendingNiiVue.reject(new Error('late failure')));

        expect(result.current.viewerError).toBeNull();
        expect(result.current.viewerIsLoading).toBe(false);
    });

    it('drops a dataset frame that resolves or fails after the viewer closed', async () => {
        const pendingFrame = deferred<{ path: string }>();
        mocks.resolveViewer.mockReturnValueOnce(pendingFrame.promise);
        const { result } = renderHook(() => useDatasetViewer({ dataset: datasetA }));
        act(() => result.current.handleVisualizerOptionClick(viewerOption));
        await waitFor(() => expect(result.current.viewerFrames.A?.loading).toBe(true));

        act(() => result.current.closeViewerModal());
        await act(async () => pendingFrame.resolve({ path: 'https://viewer.example/late' }));
        expect(result.current.viewerFrames).toEqual({});
        expect(result.current.viewerModal).toEqual({ isOpen: false, path: '', title: '' });

        const failingFrame = deferred<{ path: string }>();
        mocks.resolveViewer.mockReturnValueOnce(failingFrame.promise);
        act(() => result.current.handleVisualizerOptionClick(viewerOption));
        await waitFor(() => expect(result.current.viewerFrames.A?.loading).toBe(true));
        act(() => result.current.closeViewerModal());
        await act(async () => failingFrame.reject(new Error('late failure')));
        expect(result.current.viewerFrames).toEqual({});
    });

    it('drops a task lookup failure that arrives after the viewer closed', async () => {
        const pendingTasks = deferred<ITask[]>();
        mocks.findTasks.mockReturnValue(pendingTasks.promise);
        const plainRun = { task: { _id: 'task' } as ITask, output: { id: 'out', subdir: 'out' } as never };
        const { result } = renderHook(() => useDatasetViewer({ runConfigs: plainRun }));
        act(() => result.current.handleVisualizerOptionClick({ _id: 'html', ui: 'html', name: 'HTML' }));
        await waitFor(() => expect(mocks.findTasks).toHaveBeenCalled());

        act(() => result.current.closeViewerModal());
        await act(async () => pendingTasks.reject(new Error('late failure')));

        expect(result.current.viewerError).toBeNull();
        expect(result.current.viewerIsLoading).toBe(false);
    });

    it('reports a task lookup failure while the viewer is open', async () => {
        mocks.findTasks.mockResolvedValue([]);
        const plainRun = { task: { _id: 'task' } as ITask, output: { id: 'out', subdir: 'out' } as never };
        const { result } = renderHook(() => useDatasetViewer({ runConfigs: plainRun }));

        act(() => result.current.handleVisualizerOptionClick({ _id: 'raw', ui: 'raw', name: 'Raw' }));

        await waitFor(() =>
            expect(result.current.viewerError).toBe(
                'Unable to resolve the output task. Please close the viewer and retry.'
            )
        );
        expect(result.current.viewerIsLoading).toBe(false);
    });
});

describe('useDatasetViewer busy state', () => {
    it.each([['staged'], ['tasks'], ['stage'], ['taskFiles'], ['instance']] as const)(
        'is busy while the %s request is pending',
        (flag) => {
            mocks.pending[flag] = true;
            const { result } = renderHook(() => useDatasetViewer({ dataset: datasetA }));
            expect(result.current.isBusy).toBe(true);
        }
    );

    it('is busy while the datatype loads and idle otherwise', () => {
        const { result, rerender } = renderHook(() => useDatasetViewer({ dataset: datasetA }));
        expect(result.current.isBusy).toBe(false);

        mocks.datatypeLoading = true;
        rerender();

        expect(result.current.isBusy).toBe(true);
        expect(result.current.visualizersAreLoading).toBe(true);
    });
});
