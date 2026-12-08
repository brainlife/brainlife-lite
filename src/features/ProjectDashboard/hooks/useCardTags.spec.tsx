import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/axios.config';
import type { IDashboardCombo } from '@/hooks/dashboardQueries';
import { useCardTags } from './useCardTags';
import useDashboardControls from './useDashboardControls';

vi.mock('@/axios.config', () => ({ default: { get: vi.fn(), put: vi.fn() } }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ auth: { payload: {} } }) }));

const get = vi.mocked(axiosInstance.get);

const combo = (user_tags: Record<string, number>): IDashboardCombo => ({
    key: 'c',
    app_id: 'a',
    app_name: 'A',
    tags: [],
    subjects: 10,
    user_tags,
});
const tract = combo({ pilot: 4, final: 10 });
const reports = combo({ qc: 10 });

function setup(saved: { require: string[]; exclude: string[] }, initial = '/p') {
    get.mockImplementation(async (url: string) => {
        if (String(url).endsWith('/settings')) return { data: { tags: saved } };
        return { data: { hasSessions: false, sessions: [], coverage: { subjects: [] } } };
    });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(['projects', 'details', 'p'], { _id: 'p' });
    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>
            <MemoryRouter initialEntries={[initial]}>{children}</MemoryRouter>
        </QueryClientProvider>
    );
    return renderHook(
        () => {
            const controls = useDashboardControls('p');
            return {
                tract: useCardTags(controls, 'tractmeasures', tract),
                reports: useCardTags(controls, 'reports', reports),
                search: useLocation().search,
            };
        },
        { wrapper }
    );
}

describe('useCardTags', () => {
    beforeEach(() => get.mockReset());

    it("lists the card's tags, most subjects first, and starts with no filter", async () => {
        const { result } = setup({ require: [], exclude: [] });
        await waitFor(() => expect(get).toHaveBeenCalled());
        expect(result.current.tract.tags).toEqual([
            { tag: 'final', subjects: 10 },
            { tag: 'pilot', subjects: 4 },
        ]);
        expect(result.current.tract.cardControls.tagFilter).toEqual({ require: [], exclude: [] });
    });

    it('a selection changes only its own card and is kept in the URL', async () => {
        const { result } = setup({ require: [], exclude: [] });
        act(() => result.current.tract.setFilter({ require: ['pilot'], exclude: [] }));
        expect(result.current.tract.filter).toEqual({ require: ['pilot'], exclude: [] });
        expect(result.current.reports.filter).toEqual({ require: [], exclude: [] });
        expect(decodeURIComponent(result.current.search)).toBe('?tags.tractmeasures=pilot');
        expect(result.current.tract.changed).toBe(true);
        act(() => result.current.tract.setFilter(result.current.tract.defaultFilter));
        expect(result.current.search).toBe('');
    });

    it("the saved default applies only the tags each card's runs carry", async () => {
        const { result } = setup({ require: ['pilot', 'qc'], exclude: [] });
        await waitFor(() => expect(result.current.tract.filter.require).toEqual(['pilot']));
        expect(result.current.reports.filter).toEqual({ require: ['qc'], exclude: [] });
        expect(result.current.tract.changed).toBe(false);
    });

    it('"~" in the URL clears the default for that card', async () => {
        const { result } = setup({ require: ['pilot'], exclude: [] }, '/p?tags.tractmeasures=~');
        await waitFor(() => expect(get).toHaveBeenCalled());
        expect(result.current.tract.filter).toEqual({ require: [], exclude: [] });
    });
});
