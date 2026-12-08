import { queryUsers } from '@/hooks/userQueries';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import AutocompleteAsync from './AutocompleteAsyncChakra';
import AutocompleteSelectUsers from './AutocompleteSelectUsersChakra';

vi.mock('./AutocompleteAsyncChakra', () => ({ default: vi.fn(() => null) }));
vi.mock('@/hooks/userQueries', () => ({
    queryUsers: vi.fn(),
    userQueries: {
        byIds: {
            ids: () => ({ queryKey: ['users'], queryFn: async () => ({ count: 0, profiles: [] }) }),
        },
    },
}));

afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
});

it('maps the profile payload returned by a user search into options', async () => {
    vi.useFakeTimers();
    const profile = { sub: 1, fullname: 'Ada Example', email: 'ada@example.test' };
    vi.mocked(queryUsers).mockResolvedValue({ count: 1, profiles: [profile] });
    render(
        <QueryClientProvider client={new QueryClient()}>
            <AutocompleteSelectUsers selectedOptions={[]} onChange={vi.fn()} />
        </QueryClientProvider>
    );

    const options = vi.mocked(AutocompleteAsync).mock.calls[0][0].getOptionsRequest('Ada');
    await act(() => vi.advanceTimersByTimeAsync(500));

    expect(await options).toEqual([{ label: profile.fullname, value: profile, isFixed: false, isDisabled: false }]);
    expect(queryUsers).toHaveBeenCalledWith({
        find: JSON.stringify({ $or: [{ fullname: { $regex: 'Ada', $options: 'i' } }] }),
    });
});

it('rejects the options request when the user search fails', async () => {
    vi.useFakeTimers();
    vi.mocked(queryUsers).mockRejectedValue(new Error('search failed'));
    render(
        <QueryClientProvider client={new QueryClient()}>
            <AutocompleteSelectUsers selectedOptions={[]} onChange={vi.fn()} />
        </QueryClientProvider>
    );

    const options = vi.mocked(AutocompleteAsync).mock.calls[0][0].getOptionsRequest('Ada');
    const rejection = expect(options).rejects.toThrow('search failed');
    await act(() => vi.advanceTimersByTimeAsync(500));

    await rejection;
});
