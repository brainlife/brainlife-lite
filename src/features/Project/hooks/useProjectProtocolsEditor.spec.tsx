import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { beforeEach, expect, it, vi } from 'vitest';
import { IProject } from '@/domains/project/Project.model';
import useProjectProtocolsEditor from './useProjectProtocolsEditor';

const mocks = vi.hoisted(() => ({ get: vi.fn(), put: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get, put: mocks.put } }));

const protocols = [
    { _id: 'a1', name: 'Project own', scope: 'project', current_version: 1 },
    { _id: 'b2', name: 'Lab protocol', scope: 'lab', current_version: 3 },
    { _id: 'c3', name: 'Center protocol', scope: 'center', current_version: 2 },
];
const entries = [
    { label: '3T baseline', protocol: 'b2', version: 2, name: 'Lab protocol', current_version: 3, usable: true },
    { label: '7T follow-up', protocol: 'c3', version: 1, name: 'Center protocol', current_version: 2, usable: true },
];

beforeEach(() => {
    mocks.get.mockReset();
    mocks.put.mockReset();
    mocks.put.mockResolvedValue({ data: { protocols: [] } });
    mocks.get.mockResolvedValue({ data: { project: { _id: 'p1', name: 'P' }, can_edit: true, protocols, entries } });
    vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://wh.test/');
});

async function setup() {
    const wrapper = ({ children }: PropsWithChildren) => (
        <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
            {children}
        </QueryClientProvider>
    );
    const hook = renderHook(() => useProjectProtocolsEditor({ _id: 'p1' } as IProject), { wrapper });
    await waitFor(() => expect(hook.result.current.options.length).toBeGreaterThan(0));
    return hook;
}

it('groups usable protocols by scope', async () => {
    const { result } = await setup();
    expect(result.current.options.map((o) => o.scope)).toEqual(['project', 'lab', 'center']);
});
it('starts with one row per visit type', async () => {
    const { result } = await setup();
    expect(result.current.rows.map((r) => [r.label, r.version])).toEqual([
        ['3T baseline', 2],
        ['7T follow-up', 1],
    ]);
});
it('keeps an entry whose protocol is no longer usable', async () => {
    mocks.get.mockResolvedValue({
        data: {
            protocols,
            entries: [{ label: 'Old', protocol: 'zz', version: 2, name: 'Gone', current_version: 2, usable: false }],
        },
    });
    const { result } = await setup();
    expect(result.current.rows).toHaveLength(1);
    expect(result.current.rows[0]).toMatchObject({ protocol: 'zz', version: 2, usable: false });
    expect(result.current.dirty).toBe(false);
    await act(() => result.current.save());
    expect(mocks.put).not.toHaveBeenCalled();
});
it('adds a visit type defaulting to the newest version and lists all versions', async () => {
    const { result } = await setup();
    act(() => result.current.add());
    act(() => result.current.rename(2, 'Extra'));
    act(() => result.current.selectProtocol(2, 'b2'));
    expect(result.current.rows[2]).toMatchObject({ version: 3, versions: [1, 2, 3] });
    await act(() => result.current.save());
    expect(mocks.put.mock.calls[0][1].protocols[2]).toEqual({ label: 'Extra', protocol: 'b2', version: 3 });
});
it('blocks save on a duplicate or invalid label', async () => {
    const { result } = await setup();
    act(() => result.current.add());
    act(() => result.current.selectProtocol(2, 'a1'));
    act(() => result.current.rename(2, '3t BASELINE'));
    expect(result.current.rowErrors[2]).toBeTruthy();
    expect(result.current.rowErrors[0]).toBeTruthy();
    await act(() => result.current.save());
    act(() => result.current.rename(2, 'bad/label'));
    expect(result.current.rowErrors[2]).toBeTruthy();
    await act(() => result.current.save());
    expect(mocks.put).not.toHaveBeenCalled();
});
it('removing the last visit type saves []', async () => {
    mocks.get.mockResolvedValue({ data: { protocols, entries: [entries[0]] } });
    const { result } = await setup();
    act(() => result.current.remove(0));
    await act(() => result.current.save());
    expect(mocks.put.mock.calls[0][1]).toEqual({ protocols: [] });
});
it('shows the server message on 403', async () => {
    mocks.put.mockRejectedValue(
        Object.assign(new Error('x'), {
            isAxiosError: true,
            response: {
                status: 403,
                data: { message: "this project can use its own, its lab's or its center's protocols" },
            },
        })
    );
    const { result } = await setup();
    act(() => result.current.remove(1));
    await act(() => result.current.save());
    expect(result.current.error).toMatch(/its lab's/);
});
it('is not dirty after a successful save', async () => {
    const { result } = await setup();
    act(() => result.current.remove(1));
    expect(result.current.dirty).toBe(true);
    await act(() => result.current.save());
    expect(mocks.put).toHaveBeenCalledTimes(1);
    expect(result.current.dirty).toBe(false);
});
it('does not add beyond 20 visit types', async () => {
    const { result } = await setup();
    for (let i = 0; i < 25; i++) act(() => result.current.add());
    expect(result.current.rows).toHaveLength(20);
    expect(result.current.canAdd).toBe(false);
});
