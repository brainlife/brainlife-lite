import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { IDataset } from '@/models/Dataset.model';
import { ETaskStatus } from '@/models/Instance.model';
import type { ProcessGraphDataNode } from '@/features/ProjectProcessEditor/processEditor.types';

const mocks = vi.hoisted(() => ({
    get: vi.fn(),
    fetchQuery: vi.fn(),
    findStaged: vi.fn(),
    findTasks: vi.fn(),
    getTaskFiles: vi.fn().mockResolvedValue([]),
    datatype: {
        _id: 'html-type',
        name: 'report/html',
        uis: [
            { _id: 'raw', ui: 'raw', name: 'File Viewer' },
            { _id: 'html', ui: 'html', name: 'HTML Viewer' },
        ],
    },
}));
vi.mock('@/axios.config', () => ({ default: { get: mocks.get } }));
vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@tanstack/react-query')>()),
    useQuery: () => ({ data: undefined }),
    useQueryClient: () => ({ fetchQuery: mocks.fetchQuery }),
}));
vi.mock('@/hooks/useGetDataTypeById', () => ({ default: () => ({ data: mocks.datatype, isLoading: false }) }));
vi.mock('@/hooks/useGetStagedTaskByDatasetIdImperative', () => ({
    default: () => ({ mutateAsync: mocks.findStaged }),
}));
vi.mock('@/hooks/useStageData', () => ({ default: () => ({ mutateAsync: vi.fn() }) }));
vi.mock('@/hooks/useCreateInstance', () => ({ default: () => ({ mutateAsync: vi.fn() }) }));
vi.mock('@/hooks/useGetTaskFilesByTaskIdImperative', () => ({
    default: () => ({ mutateAsync: mocks.getTaskFiles }),
}));
vi.mock('@/hooks/useGetTasksImperative', () => ({ default: () => ({ mutateAsync: mocks.findTasks }) }));
vi.mock('@/features/ProjectDataS3/components/NiiVueViewer', () => ({
    default: ({ fileUrl, fileName, isMask, isCsd, isOmeZarr, meshSources }: { fileUrl: string; fileName: string; isMask: boolean; isCsd?: boolean; isOmeZarr?: boolean; meshSources?: {url: string}[] }) => (
        <div data-testid="direct-nifti" data-url={fileUrl} data-mask={String(isMask)} data-csd={String(isCsd)} data-zarr={String(isOmeZarr)} data-meshes={JSON.stringify(meshSources)}>
            {fileName}
        </div>
    ),
}));
vi.mock('@/features/ProjectDataS3/components/TiffImageViewer', () => ({ default: () => null }));
vi.mock('./TextPreviewDialog', () => ({
    default: ({ sourceUrl, fileName, embedded }: { sourceUrl: string; fileName: string; embedded: boolean }) => (
        <div data-testid="json-preview" data-url={sourceUrl} data-embedded={String(embedded)}>{fileName}</div>
    ),
}));
vi.mock('./AwsBatchOutputViewer', () => ({
    default: ({ source }: { source: { taskId: string; mode: string } }) => (
        <div>
            AWS output {source.taskId} {source.mode}
        </div>
    ),
}));
vi.mock('./DatasetViewerSidebar', () => ({ default: () => null }));
vi.mock('@/components/DatasetModal/DatasetModal', () => ({ default: () => null }));
vi.mock('@/components/Avatar/AvatarBrainlife', () => ({ default: () => null }));
vi.mock('@/components/DatatypeNext', () => ({ default: () => null }));
vi.mock('@/components/DataStatusIcon', () => ({ default: () => null }));
vi.mock('@/hooks/useDownloadTaskFiles', () => ({ default: () => vi.fn() }));

import VisualizeDatatypeButton from './VisualizeDatatypeButton';
import { ProcessEditorInventoryDataItem } from '@/features/ProjectProcessEditor/components/ProcessEditorInventoryItem';

const dataset = { _id: 'dataset', datatype: mocks.datatype, project: 'project' } as IDataset;
beforeEach(() => {
    mocks.findTasks.mockReset().mockResolvedValue([{ _id: 'task' }]);
});
afterEach(() => {
    cleanup();
    vi.clearAllMocks();
});

async function choose(name: string | RegExp) {
    fireEvent.click(screen.getByRole('button', { name: 'Visualize' }));
    fireEvent.click(await screen.findByRole('menuitem', { name }));
}

describe('S3 T1 viewer selection', () => {
    beforeEach(() => vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://warehouse.example/api/'));
    afterEach(() => vi.unstubAllEnvs());

    const t1Datatype = {
        _id: 't1-type',
        name: 'neuro/t1w',
        uis: [
            { ui: 'niivue', name: 'Niivue' },
            { ui: 'papaya', name: 'Papaya' },
            { ui: 'volumeviewer', name: 'Volume Viewer' },
        ],
    };

    it.each([
        ['s3fs', 'Papaya', 'papaya'],
        ['s3fs', 'Volume Viewer', 'volumeviewer'],
        ['s3fs-embargo', 'Papaya', 'papaya'],
        ['s3fs-embargo', 'Volume Viewer', 'volumeviewer'],
    ])('opens %s T1 data in the selected %s web tool', async (storage, name, ui) => {
        mocks.get.mockResolvedValue({ data: { files: [{ name: 't1.nii.gz' }] } });
        mocks.findStaged.mockResolvedValue({
            _id: 'stage',
            config: { _outputs: [{ dataset_id: 'dataset', subdir: 'dataset', files: { t1: 't1.nii.gz' } }] },
        });
        render(
            <VisualizeDatatypeButton dataset={{ ...dataset, storage, datatype: t1Datatype }} openInModal>
                Visualize
            </VisualizeDatatypeButton>
        );

        await choose(name);
        await waitFor(() => expect(document.querySelector('iframe')).not.toBeNull());
        const src = new URL(document.querySelector('iframe')!.src);
        expect(src.pathname).toContain(`/view/stage/${ui}/`);
        expect(JSON.parse(atob(src.hash.slice(1)))).toEqual({
            task_id: 'stage',
            type: ui,
            datatype: 'neuro/t1w',
            subdir: 'dataset',
            files: { t1: 't1.nii.gz' },
        });
        expect(screen.queryByTestId('direct-nifti')).not.toBeInTheDocument();
    });

    it('still opens Niivue directly without staging when selected', async () => {
        mocks.get.mockResolvedValue({ data: { files: [{ name: 't1.nii.gz' }] } });
        render(
            <VisualizeDatatypeButton dataset={{ ...dataset, storage: 's3fs', datatype: t1Datatype }} openInModal>
                Visualize
            </VisualizeDatatypeButton>
        );

        await choose('Niivue');
        expect(await screen.findByTestId('direct-nifti')).toHaveAttribute(
            'data-url',
            expect.stringContaining('/dataset/dataset/viz-file/t1.nii.gz')
        );
        expect(document.querySelector('iframe')).toBeNull();
        expect(mocks.findStaged).not.toHaveBeenCalled();
    });
});

describe('external DANDI NIfTI viewers', () => {
    const url = 'https://dandiarchive.s3.amazonaws.com/blobs/example';
    function externalDataset(name: string, slot: string) {
        return {
            _id: 'external',
            project: 'project',
            storage: 'external',
            datatype: {
                _id: 'type',
                name,
                uis: [
                    { ui: 'papaya', name: 'Papaya' },
                    { ui: 'volumeviewer', name: 'Volume Viewer' },
                ],
            },
            storage_config: {
                provider: 'dandi',
                access: { type: 'https-range', url },
                files: [{ id: slot, filename: `${slot}.nii.gz` }],
            },
        } as unknown as IDataset;
    }
    it.each([
        ['neuro/mask', 'mask'],
        ['neuro/microscopy/nifti', 'image'],
    ])('loads %s in Niivue without staging', async (name, slot) => {
        render(
            <VisualizeDatatypeButton dataset={externalDataset(name, slot)} openInModal>
                Visualize
            </VisualizeDatatypeButton>
        );
        await choose(/^Niivue/);
        const viewer = await screen.findByTestId('direct-nifti');
        expect(viewer).toHaveAttribute('data-url', url);
        expect(viewer).toHaveTextContent(`${slot}.nii.gz`);
        expect(viewer).toHaveAttribute('data-mask', String(slot === 'mask'));
        expect(mocks.findStaged).not.toHaveBeenCalled();
        expect(mocks.findTasks).not.toHaveBeenCalled();
    });
    it.each(['Papaya', 'Volume Viewer'])(
        'passes the public mask URL to %s without staging or credentials',
        async (name) => {
            render(
                <VisualizeDatatypeButton dataset={externalDataset('neuro/mask', 'mask')} openInModal>
                    Visualize
                </VisualizeDatatypeButton>
            );
            await choose(name);
            await waitFor(() => expect(document.querySelector('iframe')).not.toBeNull());
            const src = document.querySelector('iframe')!.src;
            const config = JSON.parse(atob(new URL(src).hash.slice(1)));
            expect(config.files).toEqual({ mask: url });
            expect(config.task_id).toBeUndefined();
            expect(config.type).toBe(name === 'Papaya' ? 'papaya' : 'volumeviewer');
            expect(mocks.findStaged).not.toHaveBeenCalled();
        }
    );
});

describe('HTML viewer modal', () => {
    it.each(['File Viewer', 'HTML Viewer'])(
        'prefers the original Batch output over an existing staged copy for %s',
        async (name) => {
            mocks.findTasks.mockResolvedValue([
                { _id: 'original', aws_job_id: 'job', config: { _outputs: [{ id: 'report', subdir: 'report' }] } },
            ]);
            mocks.findStaged.mockResolvedValue({
                _id: 'stage',
                config: { _outputs: [{ id: 'dataset', subdir: 'dataset' }] },
            });
            render(
                <VisualizeDatatypeButton
                    dataset={{ ...dataset, prov: { task: { _id: 'original' }, output_id: 'report' } } as IDataset}
                    openInModal
                >
                    Visualize
                </VisualizeDatatypeButton>
            );
            await choose(name);
            expect(
                await screen.findByText(`AWS output original ${name === 'HTML Viewer' ? 'html' : 'raw'}`)
            ).toBeVisible();
            expect(mocks.findStaged).not.toHaveBeenCalled();
            expect(mocks.getTaskFiles).not.toHaveBeenCalled();
        }
    );
    it('resolves a partial process task before choosing its viewer', async () => {
        mocks.findTasks.mockResolvedValue([{ _id: 'original', aws_job_id: 'job' }]);
        render(
            <VisualizeDatatypeButton
                runConfigs={{
                    task: { _id: 'original' },
                    output: { id: 'report', subdir: 'report', datatype: 'html-type' },
                }}
                openInModal
            >
                Visualize
            </VisualizeDatatypeButton>
        );
        await choose('HTML Viewer');
        expect(await screen.findByText('AWS output original html')).toBeVisible();
        expect(document.querySelector('iframe')).toBeNull();
    });
    it('does not reopen after closing during process task resolution', async () => {
        let resolve!: (value: unknown) => void;
        mocks.findTasks.mockReturnValue(
            new Promise((r) => {
                resolve = r;
            })
        );
        render(
            <VisualizeDatatypeButton
                runConfigs={{ task: { _id: 'original' }, output: { id: 'report', datatype: 'html-type' } }}
                openInModal
            >
                Visualize
            </VisualizeDatatypeButton>
        );
        await choose('HTML Viewer');
        fireEvent.click(screen.getByRole('button', { name: 'Close viewer modal' }));
        await act(async () => {
            resolve([{ _id: 'original', aws_job_id: 'job' }]);
        });
        expect(screen.queryByRole('button', { name: 'Close viewer modal' })).not.toBeInTheDocument();
    });

    it.each(['File Viewer', 'HTML Viewer'])('bypasses SSH listing for AWS dataset %s', async (name) => {
        mocks.findStaged.mockResolvedValue({
            _id: 'batch-task',
            aws_job_id: 'job',
            config: { _outputs: [{ dataset_id: 'dataset', subdir: 'report' }] },
        });
        render(
            <VisualizeDatatypeButton dataset={dataset} openInModal>
                Visualize
            </VisualizeDatatypeButton>
        );
        await choose(name);
        expect(
            await screen.findByText(`AWS output batch-task ${name === 'HTML Viewer' ? 'html' : 'raw'}`)
        ).toBeVisible();
        expect(mocks.getTaskFiles).not.toHaveBeenCalled();
    });
    it('opens AWS process output directly without the legacy iframe', async () => {
        render(
            <VisualizeDatatypeButton
                runConfigs={{
                    task: { _id: 'batch-task', aws_job_id: 'job' },
                    output: { id: 'report', datatype: 'html-type', subdir: 'report' },
                }}
                openInModal
            >
                Visualize
            </VisualizeDatatypeButton>
        );
        await choose('HTML Viewer');
        expect(await screen.findByText('AWS output batch-task html')).toBeVisible();
        expect(document.querySelector('iframe')).toBeNull();
    });

    it.each(['File Viewer', 'HTML Viewer'])(
        'opens %s immediately while dataset resolution is pending',
        async (name) => {
            mocks.findStaged.mockReturnValue(new Promise(() => {}));
            render(
                <VisualizeDatatypeButton dataset={dataset} openInModal>
                    Visualize
                </VisualizeDatatypeButton>
            );
            await choose(name);
            expect(screen.getByRole('button', { name: 'Close viewer modal' })).toBeVisible();
            expect(screen.getByText('Loading selected datasets...')).toBeVisible();
        }
    );
    it('shows lookup failures inside the opened modal', async () => {
        mocks.findStaged.mockRejectedValue(new Error('Unable to access report'));
        render(
            <VisualizeDatatypeButton dataset={dataset} openInModal>
                Visualize
            </VisualizeDatatypeButton>
        );
        await choose('HTML Viewer');
        expect(await screen.findByText('Unable to access report (HTML Viewer)')).toBeVisible();
    });
    it('does not reopen a closed modal when a pending lookup completes', async () => {
        let complete!: (value: unknown) => void;
        mocks.findStaged.mockReturnValue(
            new Promise((resolve) => {
                complete = resolve;
            })
        );
        render(
            <VisualizeDatatypeButton dataset={dataset} openInModal>
                Visualize
            </VisualizeDatatypeButton>
        );
        await choose('HTML Viewer');
        fireEvent.click(screen.getByRole('button', { name: 'Close viewer modal' }));
        await act(async () => {
            complete({ _id: 'stage', config: { _outputs: [{ dataset_id: 'dataset', subdir: 'report' }] } });
        });
        expect(screen.queryByRole('button', { name: 'Close viewer modal' })).not.toBeInTheDocument();
    });
    it.each(['File Viewer', 'HTML Viewer'])(
        'keeps the inventory %s modal mounted after closing its menus',
        async (name) => {
            const node = {
                producerTaskId: 'task',
                producerStatus: ETaskStatus.FINISHED,
                dataset,
                datatypeTags: [],
                annotations: [],
                output: { id: 'report', subdir: 'report', datatype: 'html-type' },
            } as unknown as ProcessGraphDataNode;
            render(<ProcessEditorInventoryDataItem node={node} selected={false} onFocus={vi.fn()} />);
            fireEvent.click(screen.getByRole('button', { name: 'Actions' }));
            fireEvent.click(await screen.findByRole('menuitem', { name: 'Visualize' }));
            fireEvent.click(await screen.findByRole('menuitem', { name }));
            await waitFor(() =>
                expect(screen.getByTitle(name)).toHaveAttribute('src', expect.stringContaining('/view/task/'))
            );
            expect(screen.getByRole('button', { name: 'Close viewer modal' })).toBeVisible();
        }
    );
});

describe('Zarr Vectors tool', () => {
    it('opens the dedicated viewer with the dataset S3 store without staging', async () => {
        render(
            <VisualizeDatatypeButton
                dataset={{
                    _id: 'vectors',
                    project: 'project',
                    datatype: '6aa856c784691735460e3bc4',
                    storage: 's3fs',
                    storage_config: { bucket: 'bucket', prefix: 'archive/vectors/' },
                }}
                openInModal
            >
                Visualize
            </VisualizeDatatypeButton>
        );
        fireEvent.click(screen.getByRole('button', { name: 'Visualize' }));
        fireEvent.click(await screen.findByRole('menuitem', { name: /Neuroglancer \(Zarr Vectors\)/ }));
        await waitFor(() => {
            const url = document.querySelector('iframe')?.getAttribute('src');
            expect(url).toContain('https://zarr-vectors-viewer.web.app/#!');
            const state = JSON.parse(decodeURIComponent(url!.split('#!')[1]));
            expect(state.layers[0].source).toBe('s3://bucket/archive/vectors/vectors.zarrvectors/|zarr-vectors:');
        });
        expect(mocks.findStaged).not.toHaveBeenCalled();
    });
    it('does not offer the vector viewer for other datatypes', async () => {
        render(<VisualizeDatatypeButton dataset={dataset}>Visualize</VisualizeDatatypeButton>);
        fireEvent.click(screen.getByRole('button', { name: 'Visualize' }));
        expect(await screen.findByRole('menuitem', { name: 'File Viewer' })).toBeVisible();
        expect(screen.queryByRole('menuitem', { name: /Neuroglancer \(Zarr Vectors\)/ })).toBeNull();
    });
});

describe('staged NIfTI uses the installed NiiVue', () => {
    afterEach(() => {
        vi.unstubAllEnvs();
        localStorage.removeItem('jwt');
    });
    it('renders a staged T1 locally instead of embedding the production viewer', async () => {
        vi.stubEnv('VITE_AMARETTI_API_URL', 'https://amaretti.example/api/');
        localStorage.setItem('jwt', 'test-token');
        mocks.findStaged.mockResolvedValue({
            _id: 'stage',
            config: { _outputs: [{ dataset_id: 'dataset', subdir: 'dataset', files: { t1: 'aligned.nii.gz' } }] },
        });
        const datatype = { _id: 't1', name: 'neuro/anat/t1w', uis: [{ ui: 'niivue', name: 'Niivue' }] };
        render(
            <VisualizeDatatypeButton
                dataset={{ ...dataset, storage: 'local', datatype: datatype as IDataset['datatype'] }}
                openInModal
            >
                Visualize
            </VisualizeDatatypeButton>
        );
        await choose('Niivue');
        expect(await screen.findByTestId('direct-nifti')).toHaveAttribute(
            'data-url',
            'https://amaretti.example/api/task/download/stage/dataset/aligned.nii.gz?at=test-token'
        );
        expect(document.querySelector('iframe')).toBeNull();
    });
});


describe('staged TCK routing', () => {
    afterEach(() => vi.unstubAllEnvs());
    it.each(['neuro/track/tck', 'neuro/tcks'])('opens %s in the installed viewer', async (name) => {
        vi.stubEnv('VITE_AMARETTI_API_URL', 'https://amaretti.example/api/');
        mocks.findStaged.mockResolvedValue({ _id: 'stage', config: { _outputs: [{ dataset_id: 'dataset', subdir: 'dataset' }] } });
        mocks.get.mockResolvedValue({ data: { files: [{ filename: 'track.tck', attrs: { size: 12 } }] } });
        const datatype = { _id: 'tracts', name, uis: [{ ui: 'niivue', name: 'Niivue' }] };
        render(<VisualizeDatatypeButton dataset={{ ...dataset, storage: 'local', datatype: datatype as IDataset['datatype'] }} openInModal>Visualize</VisualizeDatatypeButton>);
        await choose('Niivue');
        expect(await screen.findByTestId('direct-nifti')).toHaveAttribute('data-meshes', JSON.stringify([{ name: 'track.tck', url: 'https://amaretti.example/api/task/download/stage/dataset/track.tck', size: 12 }]));
        expect(document.querySelector('iframe')).toBeNull();
    });
});


it('routes S3 CSD to the overlay and chooses lmax numerically', async () => {
    mocks.get.mockResolvedValue({data:{files:[{name:'lmax2.nii.gz'},{name:'lmax10.nii.gz'},{name:'lmax8.nii.gz'},{name:'response.txt'}]}});
    const datatype = { _id:'csd', name:'neuro/csd', uis:[{ui:'niivue', name:'Niivue'}] };
    render(<VisualizeDatatypeButton dataset={{...dataset,storage:'s3fs',datatype:datatype as IDataset['datatype']}} openInModal>Visualize</VisualizeDatatypeButton>);
    await choose('Niivue');
    const viewer = await screen.findByTestId('direct-nifti');
    expect(viewer).toHaveAttribute('data-csd','true');
    expect(viewer).toHaveTextContent('lmax10.nii.gz');
});


it('offers NiiVue for external OME-Zarr and opens the store without staging', async () => {
    mocks.fetchQuery.mockResolvedValue({_id:'project',storage_config:{bucket:'test-bucket',prefix:'CMC'}});
    const datatype = { _id:'zarr', name:'neuro/ome-zarr', uis:[{ui:'neuroglancer',name:'Neuroglancer'}] };
    render(<VisualizeDatatypeButton dataset={{...dataset, storage:'external', datatype:datatype as IDataset['datatype'], storage_config:{provider:'s3-project',locator:{project:'project',bucket:'test-bucket'},files:[{id:'zarr',kind:'prefix',source_path:'sample.ome.zarr/'}]} } as unknown as IDataset} openInModal>Visualize</VisualizeDatatypeButton>);
    await choose(/Niivue/);
    const viewer = await screen.findByTestId('direct-nifti');
    expect(viewer).toHaveAttribute('data-zarr','true');
    expect(viewer.getAttribute('data-url')).toContain('test-bucket.s3.amazonaws.com/CMC/sample.ome.zarr');
    expect(mocks.findStaged).not.toHaveBeenCalled();
    expect(document.querySelector('iframe')).toBeNull();
});


describe('registered JSON viewer', () => {
    beforeEach(() => {
        vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://warehouse.example/api/');
        vi.stubEnv('VITE_AMARETTI_API_URL', 'https://amaretti.example/api/');
    });
    afterEach(() => vi.unstubAllEnvs());
    const datatype = {
        _id: '6aa992dfdeee1367b435f3b8', name: 'neuro/seg-eval-metrics',
        files: [{ id: 'metrics', filename: 'metrics.json', required: true }],
        uis: [{ _id: 'json-registry-id', ui: 'json', name: 'JSON Viewer' }, { _id: 'raw', ui: 'raw', name: 'File Viewer' }],
    };
    it.each(['s3fs', 's3fs-embargo'])('reuses the JSON preview for %s without staging', async storage => {
        mocks.get.mockResolvedValue({ data: { files: [{ name: 'metrics.json' }, { name: 'mask.nii.gz' }] } });
        render(<VisualizeDatatypeButton dataset={{ ...dataset, storage, datatype }} openInModal>Visualize</VisualizeDatatypeButton>);
        await choose(/JSON Viewer/);
        const preview = await screen.findByTestId('json-preview');
        expect(preview).toHaveAttribute('data-url', expect.stringContaining('/dataset/dataset/viz-file/metrics.json'));
        expect(preview).toHaveAttribute('data-embedded', 'true');
        expect(mocks.findStaged).not.toHaveBeenCalled();
    });
    it('resolves a mapped metrics file in a staged dataset', async () => {
        mocks.findStaged.mockResolvedValue({ _id: 'stage', config: { _outputs: [
            { dataset_id: 'dataset', subdir: 'result', files: { metrics: 'custom metrics.json' } },
        ] } });
        render(<VisualizeDatatypeButton dataset={{ ...dataset, datatype }} openInModal>Visualize</VisualizeDatatypeButton>);
        await choose(/JSON Viewer/);
        expect(await screen.findByTestId('json-preview')).toHaveAttribute('data-url', expect.stringContaining('/task/download/stage/result/custom%20metrics.json'));
    });
    it('does not offer JSON unless selected in datatype settings', async () => {
        render(<VisualizeDatatypeButton dataset={{ ...dataset, datatype: { ...datatype, uis: [{ _id: 'raw', ui: 'raw', name: 'File Viewer' }] } }}>Visualize</VisualizeDatatypeButton>);
        fireEvent.click(screen.getByRole('button', { name: 'Visualize' }));
        expect(screen.queryByRole('menuitem', { name: /JSON Viewer/ })).not.toBeInTheDocument();
    });
    it('opens another datatype with its own JSON filename', async () => {
        mocks.get.mockResolvedValue({ data: { files: [{ name: 'statistics.json' }] } });
        render(<VisualizeDatatypeButton dataset={{ ...dataset, storage: 's3fs', datatype: { ...datatype, _id: 'other-type', name: 'other/metrics' } }} openInModal>Visualize</VisualizeDatatypeButton>);
        await choose(/JSON Viewer/);
        expect(await screen.findByTestId('json-preview')).toHaveTextContent('statistics.json');
        expect(screen.getByTestId('json-preview')).toHaveAttribute('data-url', expect.stringContaining('/statistics.json'));
    });
    it('uses the signed download endpoint for Batch task output', async () => {
        const original = { ...mocks.datatype };
        Object.assign(mocks.datatype, datatype);
        mocks.get.mockResolvedValue({ data: { url: 'https://storage.example/metrics.json?signed=true' } });
        try {
            render(<VisualizeDatatypeButton runConfigs={{
                task: { _id: 'batch-task', aws_job_id: 'job' },
                output: { id: 'metrics', datatype: datatype._id, subdir: 'output', files: { metrics: 'metrics.json' } },
            } as React.ComponentProps<typeof VisualizeDatatypeButton>['runConfigs']} openInModal>Visualize</VisualizeDatatypeButton>);
            await choose(/JSON Viewer/);
            expect(await screen.findByTestId('json-preview')).toHaveAttribute('data-url', 'https://storage.example/metrics.json?signed=true');
            expect(mocks.get).toHaveBeenCalledWith(expect.stringContaining('/task/batch-task/s3download'), expect.objectContaining({ params: { p: 'output/metrics.json' } }));
        } finally {
            Object.assign(mocks.datatype, original);
            delete (mocks.datatype as { files?: unknown }).files;
        }
    });
});
