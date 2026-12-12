import axiosInstance from '@/app/axios.config';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import useGetDownloadMultipleTotal from './useGetDownloadMultipleTotal';

vi.mock('@/app/axios.config', () => ({ default: { head: vi.fn() } }));

describe('useGetDownloadMultipleTotal', () => {
    it.each([
        { headers: { 'content-length': '1024' }, expected: 1024 },
        { headers: { 'content-length': 2048 }, expected: 2048 },
        { headers: { 'Content-Length': '512' }, expected: 512 },
        { headers: {}, expected: 0 },
    ])('reads download size from $headers', async ({ headers, expected }) => {
        vi.mocked(axiosInstance.head).mockResolvedValue({ headers });
        const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
        const { result, unmount } = renderHook(() => useGetDownloadMultipleTotal(), {
            wrapper: ({ children }: PropsWithChildren) => (
                <QueryClientProvider client={client}>{children}</QueryClientProvider>
            ),
        });

        const size = await result.current.mutateAsync({
            projectId: 'project',
            currentPrefix: 'input/',
            items: [{ name: 'image.nii', path: 'input/image.nii', type: 'file', selected: true }],
        });

        expect(size).toBe(expected);
        expect(axiosInstance.head).toHaveBeenLastCalledWith(
            expect.stringContaining('files/project/download-multiple'),
            { params: { prefix: 'input/', paths: ['image.nii'] } }
        );
        unmount();
        client.clear();
    });
});
