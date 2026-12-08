import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/axios.config';
import { useReportViewer } from './useReportViewer';
import type { ReportCell } from './useReports';

vi.mock('@/axios.config', () => ({ default: { post: vi.fn() } }));
const post = vi.mocked(axiosInstance.post);

const cell = (s: string): ReportCell => ({
    subject: s,
    hasReport: true,
    datasetId: `d-${s}`,
    date: null,
    session: null,
    group: 'all',
});

function wrapper() {
    const client = new QueryClient();
    return ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
}

describe('useReportViewer', () => {
    beforeEach(() => {
        post.mockReset();
    });

    it('A requested, then B; A resolving last never replaces B', async () => {
        const resolvers: Record<string, (v: unknown) => void> = {};
        post.mockImplementation(
            (url: string) =>
                new Promise((resolve) => {
                    resolvers[String(url).includes('d-a') ? 'a' : 'b'] = resolve;
                })
        );
        const { result } = renderHook(() => useReportViewer('p'), { wrapper: wrapper() });
        act(() => void result.current.open(cell('a')));
        act(() => void result.current.open(cell('b')));
        await waitFor(() => expect(Object.keys(resolvers)).toHaveLength(2));
        await act(async () => resolvers.b({ data: { ticket: 't', path: '/r/b' } }));
        await act(async () => resolvers.a({ data: { ticket: 't', path: '/r/a' } }));
        expect(result.current.selected?.subject).toBe('b');
        expect(result.current.frameUrl).toContain('r/b');
        expect(result.current.linkUrl).toContain('r/b');
    });

    it('a ticket arriving after close is ignored', async () => {
        let resolve: (v: unknown) => void = () => undefined;
        post.mockImplementation(() => new Promise((r) => (resolve = r)));
        const { result } = renderHook(() => useReportViewer('p'), { wrapper: wrapper() });
        act(() => void result.current.open(cell('a')));
        await waitFor(() => expect(post).toHaveBeenCalled());
        act(() => result.current.close());
        await act(async () => resolve({ data: { ticket: 't', path: '/r/a' } }));
        expect(result.current.selected).toBeNull();
        expect(result.current.frameUrl).toBeNull();
    });
});
