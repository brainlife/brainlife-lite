import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import type { IDataset } from '@/domains/dataset/Dataset.model';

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
export { mocks };
vi.mock('@/axios.config', () => ({ default: { get: mocks.get } }));
vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@tanstack/react-query')>()),
    useQuery: () => ({ data: undefined }),
    useQueryClient: () => ({ fetchQuery: mocks.fetchQuery }),
}));
vi.mock('@/domains/datatype/useGetDataTypeById', () => ({
    default: () => ({ data: mocks.datatype, isLoading: false }),
}));
vi.mock('@/domains/dataset/useGetStagedTaskByDatasetIdImperative', () => ({
    default: () => ({ mutateAsync: mocks.findStaged }),
}));
vi.mock('@/domains/dataset/useStageData', () => ({ default: () => ({ mutateAsync: vi.fn() }) }));
vi.mock('@/domains/instance/useCreateInstance', () => ({ default: () => ({ mutateAsync: vi.fn() }) }));
vi.mock('@/domains/taskFile/useGetTaskFilesByTaskIdImperative', () => ({
    default: () => ({ mutateAsync: mocks.getTaskFiles }),
}));
vi.mock('@/domains/task/useGetTasksImperative', () => ({ default: () => ({ mutateAsync: mocks.findTasks }) }));
vi.mock('@/features/ProjectDataS3/components/NiiVueViewer', () => ({
    default: ({
        fileUrl,
        fileName,
        isMask,
        isCsd,
        isOmeZarr,
        meshSources,
    }: {
        fileUrl: string;
        fileName: string;
        isMask: boolean;
        isCsd?: boolean;
        isOmeZarr?: boolean;
        meshSources?: { url: string }[];
    }) => (
        <div
            data-testid="direct-nifti"
            data-url={fileUrl}
            data-mask={String(isMask)}
            data-csd={String(isCsd)}
            data-zarr={String(isOmeZarr)}
            data-meshes={JSON.stringify(meshSources)}
        >
            {fileName}
        </div>
    ),
}));
vi.mock('@/features/ProjectDataS3/components/TiffImageViewer', () => ({ default: () => null }));
vi.mock('./TextPreviewDialog', () => ({
    default: ({ sourceUrl, fileName, embedded }: { sourceUrl: string; fileName: string; embedded: boolean }) => (
        <div data-testid="json-preview" data-url={sourceUrl} data-embedded={String(embedded)}>
            {fileName}
        </div>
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
vi.mock('@/domains/taskFile/useDownloadTaskFiles', () => ({ default: () => vi.fn() }));

export const dataset = { _id: 'dataset', datatype: mocks.datatype, project: 'project' } as IDataset;
beforeEach(() => {
    mocks.findTasks.mockReset().mockResolvedValue([{ _id: 'task' }]);
});
afterEach(() => {
    cleanup();
    vi.clearAllMocks();
});

export async function choose(name: string | RegExp) {
    fireEvent.click(screen.getByRole('button', { name: 'Visualize' }));
    fireEvent.click(await screen.findByRole('menuitem', { name }));
}
