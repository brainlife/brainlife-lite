import axiosInstance from '@/app/axios.config';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import useFileReferences, { combineFileReferences, MAX_REFERENCE_LOOKUPS } from './useFileReferences';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
afterEach(() => vi.resetAllMocks());

const t1 = { _id: 'd1', datatype: 'anat', desc: 'T1w' };
const bold = { _id: 'd2', datatype: 'func', desc: 'BOLD' };

it('counts each data object once across the selected paths', () => {
    expect(
        combineFileReferences([{ count: 2, datasets: [t1, bold] }, { count: 1, datasets: [t1] }, undefined])
    ).toEqual({ count: 2, datasets: [t1, bold] });
});

it('reports no data objects when nothing has loaded', () => {
    expect(combineFileReferences([undefined])).toEqual({ count: 0, datasets: [] });
});

it('looks up every selected path and combines the answers', async () => {
    vi.mocked(axiosInstance.get).mockImplementation(async (_url, config) => {
        const path = (config?.params as { path: string }).path;
        return { data: path === 'derivatives/x' ? { count: 2, datasets: [t1, bold] } : { count: 1, datasets: [bold] } };
    });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: PropsWithChildren) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useFileReferences('project-1', ['derivatives/x/', 'derivatives/y.nii.gz']), {
        wrapper,
    });

    await waitFor(() => expect(result.current.count).toBe(2));
    expect(result.current.datasets).toEqual([t1, bold]);
    expect(axiosInstance.get).toHaveBeenCalledTimes(2);
});

it('does not look anything up for very large selections', () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: PropsWithChildren) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const paths = Array.from({ length: MAX_REFERENCE_LOOKUPS + 1 }, (_, i) => `derivatives/f${i}.nii.gz`);

    const { result } = renderHook(() => useFileReferences('project-1', paths), { wrapper });

    expect(result.current).toEqual({ count: 0, datasets: [] });
    expect(axiosInstance.get).not.toHaveBeenCalled();
});
