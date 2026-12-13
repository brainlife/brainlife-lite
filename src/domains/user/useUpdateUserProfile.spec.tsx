import axiosInstance from '@/app/axios.config';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import useUpdateUserProfile from './useUpdateUserProfile';

vi.mock('@/app/axios.config', () => ({ default: { patch: vi.fn() } }));
vi.mock('@/app/AuthContext', () => ({ useAuth: () => ({ auth: { payload: { sub: 7 } } }) }));

const mockPatch = vi.mocked(axiosInstance.patch);
const profile = { private: { agreements: { a1: true } } };

function renderUseUpdateUserProfile(options: Parameters<typeof useUpdateUserProfile>[0]) {
    const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    return renderHook(() => useUpdateUserProfile(options), { wrapper });
}

beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

describe('useUpdateUserProfile', () => {
    it('passes a failed save to onError', async () => {
        const error = new Error('boom');
        mockPatch.mockRejectedValue(error);
        const onError = vi.fn();
        const { result } = renderUseUpdateUserProfile({ onError });

        act(() => result.current.mutate({ profile }));

        await waitFor(() => expect(onError).toHaveBeenCalledWith(error));
    });

    it('still calls onError when the component unmounts before the save fails', async () => {
        let rejectPatch: (error: Error) => void = () => undefined;
        mockPatch.mockReturnValue(new Promise((_resolve, reject) => (rejectPatch = reject)));
        const onError = vi.fn();
        const { result, unmount } = renderUseUpdateUserProfile({ onError });

        act(() => result.current.mutate({ profile }));
        unmount();
        rejectPatch(new Error('boom'));

        await waitFor(() => expect(onError).toHaveBeenCalled());
    });
});
