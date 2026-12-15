import axiosInstance from '@/app/axios.config';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import useTestResource from './useTestResource';

vi.mock('@/app/axios.config', () => ({ default: { put: vi.fn() } }));

const mockPut = vi.mocked(axiosInstance.put);

function renderUseTestResource(options: Parameters<typeof useTestResource>[1]) {
    const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    const { result, unmount } = renderHook(() => useTestResource('r1', options), { wrapper });
    return { result, unmount, invalidateQueries };
}

beforeEach(() => vi.clearAllMocks());

describe('useTestResource', () => {
    it('refreshes the resource and passes the test result to onSuccess', async () => {
        mockPut.mockResolvedValue({ data: { status: 'ok' } });
        const onSuccess = vi.fn();
        const { result, invalidateQueries } = renderUseTestResource({ onSuccess });

        act(() => result.current.mutate());

        await waitFor(() => expect(onSuccess).toHaveBeenCalledWith({ status: 'ok' }));
        expect(invalidateQueries).toHaveBeenCalled();
    });

    it('passes a failed request to onError', async () => {
        const error = new Error('boom');
        mockPut.mockRejectedValue(error);
        const onError = vi.fn();
        const { result } = renderUseTestResource({ onError });

        act(() => result.current.mutate());

        await waitFor(() => expect(onError).toHaveBeenCalledWith(error));
    });

    it('still calls onSuccess when the component unmounts before the test finishes', async () => {
        let resolvePut: (value: { data: { status: string } }) => void = () => undefined;
        mockPut.mockReturnValue(new Promise((resolve) => (resolvePut = resolve)));
        const onSuccess = vi.fn();
        const { result, unmount } = renderUseTestResource({ onSuccess });

        act(() => result.current.mutate());
        unmount();
        resolvePut({ data: { status: 'failed' } });

        await waitFor(() => expect(onSuccess).toHaveBeenCalledWith({ status: 'failed' }));
    });
});
