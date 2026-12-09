import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, expect, it, vi } from 'vitest';
import axiosInstance from '@/axios.config';
import useDownloadToken from './useDownloadToken';

vi.mock('@/axios.config', () => ({ default: { post: vi.fn() } }));

const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        {children}
    </QueryClientProvider>
);

beforeEach(() => {
    vi.mocked(axiosInstance.post).mockReset();
    vi.stubEnv('VITE_AUTH_API_URL', 'https://brainlife.io/api/auth/');
});

it('requests a groupless, scopeless, profile-free token from the auth refresh route when enabled', async () => {
    vi.mocked(axiosInstance.post).mockResolvedValue({ data: { jwt: 'download-token' } });
    const { result } = renderHook(() => useDownloadToken(true), { wrapper });
    await waitFor(() => expect(result.current.token).toBe('download-token'));
    expect(axiosInstance.post).toHaveBeenCalledWith('https://brainlife.io/api/auth/refresh', {
        gids: [],
        scopes: {},
        clearProfile: true,
    });
});

it('does not request a token while disabled', () => {
    renderHook(() => useDownloadToken(false), { wrapper });
    expect(axiosInstance.post).not.toHaveBeenCalled();
});

it('reports failure and has no token when the request fails', async () => {
    vi.mocked(axiosInstance.post).mockRejectedValue(new Error('nope'));
    const { result } = renderHook(() => useDownloadToken(true), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.token).toBeUndefined();
});
