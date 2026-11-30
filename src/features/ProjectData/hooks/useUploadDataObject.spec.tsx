import { IDataType } from '@/models/App.model';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import useUploadDataObject from './useUploadDataObject';

const axiosGetMock = vi.hoisted(() => vi.fn());
const axiosPostMock = vi.hoisted(() => vi.fn());
const websocketHandlers = vi.hoisted(() => ({ onMessage: undefined as undefined | ((message: unknown) => void) }));

vi.mock('@/axios.config', () => ({
    default: {
        get: axiosGetMock,
        post: axiosPostMock,
        interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
    },
}));

vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ auth: { jwt: 'jwt-token' } }) }));

vi.mock('@/legacyWebsocketManager', () => ({
    legacyInitWebsocket: (...args: unknown[]) => {
        websocketHandlers.onMessage = args[6] as (message: unknown) => void;
    },
    legacyUnsubscribeWebsocket: vi.fn(),
}));

vi.mock('@/hooks/projectQueries', async (importOriginal) => {
    const original = await importOriginal<typeof import('@/hooks/projectQueries')>();
    return {
        ...original,
        projectQueries: {
            ...original.projectQueries,
            detail: (projectId?: string) => ({
                queryKey: ['project', projectId],
                queryFn: async () => ({ _id: projectId, group_id: 42 }),
            }),
        },
    };
});

const datatype = { _id: 'dwi-id', name: 'neuro/dwi', validator: 'brainlife/validator-neuro-dwi' } as IDataType;

function createWrapper() {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return function Wrapper({ children }: PropsWithChildren) {
        return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
    };
}

function mockPrepareRequests({ existingInstance }: { existingInstance: boolean }) {
    axiosGetMock.mockImplementation(async (url: string) => {
        if (url.endsWith('instance')) return { data: { instances: existingInstance ? [{ _id: 'instance-1' }] : [] } };
        if (url.endsWith('resource/best')) return { data: { resource: { _id: 'resource-1' }, considered: [] } };
        throw new Error(`unexpected GET ${url}`);
    });
    axiosPostMock.mockImplementation(async (url: string) => {
        if (url.endsWith('instance')) return { data: { _id: 'instance-1' } };
        if (url.endsWith('task')) return { data: { task: { _id: 'upload-task', status: ETaskStatus.REQUESTED } } };
        throw new Error(`unexpected POST ${url}`);
    });
}

async function renderPreparedHook() {
    const hook = renderHook(() => useUploadDataObject('project-1'), { wrapper: createWrapper() });
    await waitFor(() => expect(hook.result.current).toBeTruthy());
    // wait for the project query so the group id is known
    await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
    });
    await act(async () => {
        await hook.result.current.prepareUpload(datatype);
    });
    return hook;
}

describe('useUploadDataObject', () => {
    beforeEach(() => {
        axiosGetMock.mockReset();
        axiosPostMock.mockReset();
        websocketHandlers.onMessage = undefined;
    });

    it('reuses the shared upload instance when it exists', async () => {
        mockPrepareRequests({ existingInstance: true });
        await renderPreparedHook();

        expect(axiosGetMock.mock.calls[0][1].params.find).toBe(JSON.stringify({ name: 'upload.42' }));
        expect(axiosPostMock.mock.calls.some(([url]) => String(url).endsWith('instance'))).toBe(false);
    });

    it('creates the shared upload instance when none exists', async () => {
        mockPrepareRequests({ existingInstance: false });
        await renderPreparedHook();

        const createCall = axiosPostMock.mock.calls.find(([url]) => String(url).endsWith('instance'));
        expect(createCall?.[1]).toEqual({ name: 'upload.42', group_id: 42 });
    });

    it('submits a noop upload task on the best validator resource', async () => {
        mockPrepareRequests({ existingInstance: true });
        await renderPreparedHook();

        expect(axiosGetMock.mock.calls[1][1].params).toEqual({ service: datatype.validator, gids: [1] });
        const taskCall = axiosPostMock.mock.calls.find(([url]) => String(url).endsWith('task'));
        expect(taskCall?.[1]).toMatchObject({
            instance_id: 'instance-1',
            name: 'upload',
            service: 'brainlife/app-noop',
            preferred_resource_id: 'resource-1',
            max_runtime: 600000,
        });
    });

    it('is ready for files only once the upload task has finished on a resource', async () => {
        mockPrepareRequests({ existingInstance: true });
        const { result } = await renderPreparedHook();
        expect(result.current.isReadyForFiles).toBe(false);

        act(() =>
            websocketHandlers.onMessage?.({
                msg: { _id: 'upload-task', status: ETaskStatus.FINISHED, resource_id: 'resource-1' } as ITask,
            })
        );
        expect(result.current.isReadyForFiles).toBe(true);
    });

    it('rejects when no resource can run the validator', async () => {
        mockPrepareRequests({ existingInstance: true });
        axiosGetMock.mockImplementation(async (url: string) =>
            url.endsWith('instance') ? { data: { instances: [{ _id: 'instance-1' }] } } : { data: { considered: [] } }
        );
        const { result } = renderHook(() => useUploadDataObject('project-1'), { wrapper: createWrapper() });
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
        });

        await expect(result.current.prepareUpload(datatype)).rejects.toThrow('busy');
    });

    it('validates, then reports the registered dataset when the archive task appears', async () => {
        mockPrepareRequests({ existingInstance: true });
        const { result } = await renderPreparedHook();
        axiosPostMock.mockResolvedValueOnce({ data: { validator_task: { _id: 'validation-task' } } });

        await act(async () => {
            await result.current.finalizeUpload({
                datatypeId: 'dwi-id',
                description: '',
                datatypeTags: [],
                annotations: [],
                subject: 'sub-01',
                session: '',
                fileIds: [],
                sidecarText: '',
            });
        });
        expect(result.current.stage).toBe('validating');
        expect(axiosPostMock.mock.calls.at(-1)?.[1]).toMatchObject({
            task: 'upload-task',
            datatype: 'dwi-id',
            meta: { subject: 'sub-01' },
        });

        axiosGetMock.mockResolvedValueOnce({ data: [{ product: { errors: [] } }] });
        await act(async () => {
            websocketHandlers.onMessage?.({ msg: { _id: 'validation-task', status: ETaskStatus.FINISHED } });
        });
        expect(result.current.stage).toBe('validating');

        act(() =>
            websocketHandlers.onMessage?.({
                msg: {
                    service: 'brainlife/app-archive',
                    deps_config: [{ task: 'validation-task' }],
                    config: { datasets: [{ dataset_id: 'dataset-9' }] },
                } as ITask,
            })
        );
        expect(result.current.stage).toBe('done');
        expect(result.current.datasetId).toBe('dataset-9');
    });

    it('shows the validator errors and lets the user go back', async () => {
        mockPrepareRequests({ existingInstance: true });
        const { result } = await renderPreparedHook();
        axiosPostMock.mockResolvedValueOnce({ data: { validator_task: { _id: 'validation-task' } } });
        await act(async () => {
            await result.current.finalizeUpload({
                datatypeId: 'dwi-id',
                description: '',
                datatypeTags: [],
                annotations: [],
                subject: 'sub-01',
                session: '',
                fileIds: [],
                sidecarText: '',
            });
        });

        axiosGetMock.mockResolvedValueOnce({ data: [{ product: { errors: ['bvals do not match'] } }] });
        await act(async () => {
            websocketHandlers.onMessage?.({ msg: { _id: 'validation-task', status: ETaskStatus.FINISHED } });
        });
        await waitFor(() => expect(result.current.stage).toBe('failed'));
        expect(result.current.errors).toEqual(['bvals do not match']);

        act(() => result.current.retryAfterFailure());
        expect(result.current.stage).toBe('editing');
        expect(result.current.errors).toEqual([]);
    });

    it('reports a validator that produced no product', async () => {
        mockPrepareRequests({ existingInstance: true });
        const { result } = await renderPreparedHook();
        axiosPostMock.mockResolvedValueOnce({ data: { validator_task: { _id: 'validation-task' } } });
        await act(async () => {
            await result.current.finalizeUpload({
                datatypeId: 'dwi-id',
                description: '',
                datatypeTags: [],
                annotations: [],
                subject: 'sub-01',
                session: '',
                fileIds: [],
                sidecarText: '',
            });
        });

        axiosGetMock.mockResolvedValueOnce({ data: [] });
        await act(async () => {
            websocketHandlers.onMessage?.({ msg: { _id: 'validation-task', status: ETaskStatus.FINISHED } });
        });
        await waitFor(() => expect(result.current.stage).toBe('failed'));
        expect(result.current.errors[0]).toContain("didn't generate product.json");
    });
});
