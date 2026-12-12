import axiosInstance from '@/app/axios.config';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import useGetActiveRuleLogsForProject from './useGetActiveRuleLogsForProject';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
afterEach(() => vi.resetAllMocks());

const rules = [
    { _id: 'rule-1', active: true, removed: false },
    { _id: 'rule-2', active: true, removed: false },
    { _id: 'rule-3', active: false, removed: false },
];

function mockResponses(logFor: (ruleId: string) => unknown) {
    vi.mocked(axiosInstance.get).mockImplementation(async (url: string) => {
        if (url.includes('rule/log/')) return { data: logFor(url.split('rule/log/')[1]) };
        return { data: { count: rules.length, rules } };
    });
}

function setup() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: PropsWithChildren) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    return { client, ...renderHook(() => useGetActiveRuleLogsForProject('project-1'), { wrapper }) };
}

it('returns one log per active rule once they have loaded', async () => {
    mockResponses((ruleId) => ({ id: ruleId, version: 1 }));
    const { result } = setup();

    await waitFor(() => expect(result.current.data).toHaveLength(2));
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.data).toEqual([
        { id: 'rule-1', version: 1 },
        { id: 'rule-2', version: 1 },
    ]);
    expect(result.current.rules).toEqual(rules);
});

it('returns the new logs after every log has loaded and one is refetched with new data', async () => {
    mockResponses((ruleId) => ({ id: ruleId, version: 1 }));
    const { client, result } = setup();
    await waitFor(() => expect(result.current.data).toEqual([expect.anything(), expect.anything()]));
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    mockResponses((ruleId) => ({ id: ruleId, version: 2 }));
    await act(async () => {
        await client.refetchQueries({ queryKey: ['ruleLog'] });
    });

    await waitFor(() =>
        expect(result.current.data).toEqual([
            { id: 'rule-1', version: 2 },
            { id: 'rule-2', version: 2 },
        ])
    );
});
