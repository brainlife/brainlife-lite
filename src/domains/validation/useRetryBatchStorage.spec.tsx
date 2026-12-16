import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { Batch, engineApi } from './validationEngine';
import { useRetryBatchStorage } from './useRetryBatchStorage';

vi.mock('./validationEngine', async (importOriginal) => {
    const actual = await importOriginal<typeof import('./validationEngine')>();
    return { ...actual, engineApi: { retryStorage: vi.fn() } };
});

const retryStorage = vi.mocked(engineApi.retryStorage);
const batch = { id: 'b1' } as Batch;

function setup(target?: Batch) {
    const client = new QueryClient();
    const invalidate = vi.spyOn(client, 'invalidateQueries').mockResolvedValue();
    const wrapper = ({ children }: PropsWithChildren) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    return { invalidate, ...renderHook(() => useRetryBatchStorage(target), { wrapper }) };
}

beforeEach(() => vi.clearAllMocks());

describe('useRetryBatchStorage', () => {
    it('requests the retry and refreshes the batches', async () => {
        retryStorage.mockResolvedValue(undefined as never);
        const { result, invalidate } = setup(batch);
        await act(() => result.current.retryStorage());
        expect(retryStorage).toHaveBeenCalledWith('b1');
        expect(invalidate).toHaveBeenCalledWith({ queryKey: ['validation-engine', 'batches'] });
        expect(result.current.retryingId).toBe('');
        expect(result.current.retryError).toBeUndefined();
    });

    it('keeps the error with the batch id when the retry fails', async () => {
        retryStorage.mockRejectedValue(new Error('No luck'));
        const { result, invalidate } = setup(batch);
        await act(() => result.current.retryStorage());
        expect(result.current.retryError).toEqual({ id: 'b1', message: expect.any(String) });
        expect(invalidate).not.toHaveBeenCalled();
        expect(result.current.retryingId).toBe('');
    });

    it('does nothing without a batch', async () => {
        const { result } = setup();
        await act(() => result.current.retryStorage());
        expect(retryStorage).not.toHaveBeenCalled();
    });
});
