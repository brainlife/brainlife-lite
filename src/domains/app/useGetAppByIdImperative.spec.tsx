import axiosInstance from '@/app/axios.config';
import { IAppWithInputOutputDatatypes } from './App.model';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { appQueries } from './appQueries';
import useGetAppByIdImperative from './useGetAppByIdImperative';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
afterEach(() => vi.resetAllMocks());

const app: IAppWithInputOutputDatatypes = {
    _id: 'app-1',
    name: 'Test app',
    desc: '',
    inputs: [{ id: 'input', datatype: { _id: 'datatype-1', name: 'neuro/anat/t1w' } }],
    outputs: [],
};

function setup() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    const wrapper = ({ children }: PropsWithChildren) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    return { client, ...renderHook(useGetAppByIdImperative, { wrapper }) };
}

it('returns and caches the app with its populated datatypes', async () => {
    vi.mocked(axiosInstance.get).mockResolvedValue({ data: { apps: [app], count: 1 } });
    const { client, result } = setup();

    await act(async () => {
        expect(await result.current.mutateAsync(app._id)).toEqual(app);
    });

    expect(client.getQueryData(appQueries.detail(app._id).queryKey)).toEqual(app);
    expect(axiosInstance.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ params: expect.objectContaining({ populate: 'inputs.datatype outputs.datatype' }) })
    );
});

it('does not fetch or create a cache entry when no app was selected', async () => {
    const { client, result } = setup();

    await act(async () => {
        expect(await result.current.mutateAsync(undefined)).toBeNull();
    });

    expect(axiosInstance.get).not.toHaveBeenCalled();
    expect(client.getQueryCache().getAll()).toHaveLength(0);
});
