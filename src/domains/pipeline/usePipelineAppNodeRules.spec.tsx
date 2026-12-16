import axiosInstance from '@/app/axios.config';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { AxiosRequestConfig } from 'axios';
import { renderHook, waitFor } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { PIPELINE_APP_NODE_TYPE } from './pipelineGraph.defs';
import usePipelineAppNodeRules from './usePipelineAppNodeRules';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
afterEach(() => vi.resetAllMocks());

const appNode = { type: PIPELINE_APP_NODE_TYPE, data: { ruleIds: ['rule-1', 'rule-2'], appId: 'app-1' } };
const otherNode = { type: PIPELINE_APP_NODE_TYPE, data: { ruleIds: ['rule-9'], appId: 'app-9' } };

function findId(config?: AxiosRequestConfig): string {
    return JSON.parse(config?.params?.find ?? '{}')._id;
}

function mockBackend({ failApp = false }: { failApp?: boolean } = {}) {
    vi.mocked(axiosInstance.get).mockImplementation(async (url: string, config?: AxiosRequestConfig) => {
        const id = findId(config);
        if (url.endsWith('rule')) return { data: { rules: [{ _id: id, name: `Rule ${id}`, app: 'app-1' }] } };
        if (failApp) throw new Error('app failed');
        return { data: { apps: [{ _id: id, name: 'My app' }] } };
    });
}

function requestedIds() {
    return vi.mocked(axiosInstance.get).mock.calls.map(([, config]) => findId(config));
}

function setup(props: { nodes: { type?: string; data: unknown }[]; ruleId: string | undefined; isOpen: boolean }) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: PropsWithChildren) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    return renderHook(() => usePipelineAppNodeRules(props), { wrapper });
}

it('does not request anything while the modal is closed', () => {
    mockBackend();
    const { result } = setup({ nodes: [appNode], ruleId: 'rule-1', isOpen: false });

    expect(axiosInstance.get).not.toHaveBeenCalled();
    expect(result.current.rules).toEqual([]);
});

it('requests every rule merged into the same app node', async () => {
    mockBackend();
    const { result } = setup({ nodes: [otherNode, appNode], ruleId: 'rule-2', isOpen: true });

    await waitFor(() => expect(result.current.rules).toHaveLength(2));
    expect(requestedIds()).toEqual(expect.arrayContaining(['rule-1', 'rule-2', 'app-1']));
    expect(requestedIds()).not.toContain('rule-9');
});

it('falls back to the selected rule alone when no canvas node holds it', async () => {
    mockBackend();
    const { result } = setup({ nodes: [], ruleId: 'rule-5', isOpen: true });

    await waitFor(() => expect(result.current.rules).toHaveLength(1));
    expect(result.current.rules[0]._id).toBe('rule-5');
});

it('reports an error when the app fails to load', async () => {
    mockBackend({ failApp: true });
    const { result } = setup({ nodes: [appNode], ruleId: 'rule-1', isOpen: true });

    await waitFor(() => expect(result.current.isError).toBe(true));
});
