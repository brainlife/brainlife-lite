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

function mockBackend({ failApp = false, failRule = false }: { failApp?: boolean; failRule?: boolean } = {}) {
    vi.mocked(axiosInstance.get).mockImplementation(async (url: string, config?: AxiosRequestConfig) => {
        const id = findId(config);
        if (url.endsWith('rule')) {
            if (failRule) throw new Error('rule failed');
        }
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

it('uses the app node, not another canvas node that lists the same rule', async () => {
    mockBackend();
    const groupNode = { type: 'group', data: { ruleIds: ['rule-1'], appId: 'app-group' } };
    const { result } = setup({ nodes: [groupNode, appNode], ruleId: 'rule-1', isOpen: true });

    await waitFor(() => expect(result.current.rules).toHaveLength(2));
    expect(requestedIds()).toContain('app-1');
    expect(requestedIds()).not.toContain('app-group');
});

it('fetches the node app id even when the rule points at a different app', async () => {
    mockBackend();
    const node = { type: PIPELINE_APP_NODE_TYPE, data: { ruleIds: ['rule-1'], appId: 'app-node' } };
    const { result } = setup({ nodes: [node], ruleId: 'rule-1', isOpen: true });

    await waitFor(() => expect(result.current.app).toBeDefined());
    expect(requestedIds()).toContain('app-node');
    expect(requestedIds()).not.toContain('app-1');
});

it('loads the app from the rule when no canvas node holds the rule', async () => {
    mockBackend();
    const { result } = setup({ nodes: [], ruleId: 'rule-5', isOpen: true });

    await waitFor(() => expect(result.current.app).toBeDefined());
    expect(requestedIds()).toContain('app-1');
});

it('does not fetch an app when neither the node nor the rule names one', async () => {
    vi.mocked(axiosInstance.get).mockImplementation(async (url: string, config?: AxiosRequestConfig) => {
        if (url.endsWith('rule')) return { data: { rules: [{ _id: findId(config), name: 'No app' }] } };
        return { data: { apps: [] } };
    });
    const node = { type: PIPELINE_APP_NODE_TYPE, data: { ruleIds: ['rule-1'] } };
    const { result } = setup({ nodes: [node], ruleId: 'rule-1', isOpen: true });

    await waitFor(() => expect(result.current.rules).toHaveLength(1));
    expect(vi.mocked(axiosInstance.get).mock.calls.every(([url]) => url.endsWith('rule'))).toBe(true);
    expect(result.current.app).toBeUndefined();
});

it('is loading while only the rules load, and while only the app loads', async () => {
    let releaseRule: () => void = () => {};
    let releaseApp: () => void = () => {};
    vi.mocked(axiosInstance.get).mockImplementation(async (url: string, config?: AxiosRequestConfig) => {
        const id = findId(config);
        if (url.endsWith('rule')) {
            await new Promise<void>((resolve) => (releaseRule = resolve));
            return { data: { rules: [{ _id: id, app: 'app-1' }] } };
        }
        await new Promise<void>((resolve) => (releaseApp = resolve));
        return { data: { apps: [{ _id: id }] } };
    });
    const node = { type: PIPELINE_APP_NODE_TYPE, data: { ruleIds: ['rule-1'], appId: 'app-1' } };
    const { result } = setup({ nodes: [node], ruleId: 'rule-1', isOpen: true });

    await waitFor(() => expect(vi.mocked(axiosInstance.get)).toHaveBeenCalledTimes(2));
    releaseApp();
    await waitFor(() => expect(result.current.app).toBeDefined());
    expect(result.current.isLoading).toBe(true);

    releaseRule();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
});

it('is loading while only the app is still loading', async () => {
    let releaseApp: () => void = () => {};
    vi.mocked(axiosInstance.get).mockImplementation(async (url: string, config?: AxiosRequestConfig) => {
        const id = findId(config);
        if (url.endsWith('rule')) return { data: { rules: [{ _id: id, app: 'app-1' }] } };
        await new Promise<void>((resolve) => (releaseApp = resolve));
        return { data: { apps: [{ _id: id }] } };
    });
    const node = { type: PIPELINE_APP_NODE_TYPE, data: { ruleIds: ['rule-1'], appId: 'app-1' } };
    const { result } = setup({ nodes: [node], ruleId: 'rule-1', isOpen: true });

    await waitFor(() => expect(result.current.rules).toHaveLength(1));
    expect(result.current.isLoading).toBe(true);
    releaseApp();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
});

it('reports an error when a rule fails to load', async () => {
    mockBackend({ failRule: true });
    const { result } = setup({ nodes: [appNode], ruleId: 'rule-1', isOpen: true });

    await waitFor(() => expect(result.current.isError).toBe(true));
});
