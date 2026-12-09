import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AxiosError } from 'axios';
import axiosInstance from '@/axios.config';
import useDashboardControls, { isFewIntegers } from './useDashboardControls';

vi.mock('@/axios.config', () => ({ default: { get: vi.fn() } }));
const authState = vi.hoisted(() => ({ value: { auth: { payload: {} as { sub?: number } } } }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => authState.value }));

const get = vi.mocked(axiosInstance.get);

const summary = { hasSessions: true, sessions: ['ses-1', 'ses-2'], coverage: { subjects: ['01', '02'] } };

function mockApi(participants: unknown | Error, settings: unknown = null) {
    get.mockImplementation(async (url: string) => {
        if (String(url).includes('/settings')) {
            if (settings === null) throw new AxiosError('404', '404', undefined, undefined, { status: 404 } as never);
            return { data: settings };
        }
        if (String(url).includes('participant/')) {
            if (participants instanceof Error) throw participants;
            return { data: participants };
        }
        return { data: summary };
    });
}

function setup(initial = '/p', project: object = { _id: 'p', publishParticipantsInfo: true }) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(['projects', 'details', 'p'], project);
    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>
            <MemoryRouter initialEntries={[initial]}>{children}</MemoryRouter>
        </QueryClientProvider>
    );
    return renderHook(() => ({ c: useDashboardControls('p'), search: useLocation().search }), { wrapper });
}

const ok = {
    columns: { group: {}, age: {}, hand: { Levels: { 1: 'L', 2: 'R' } } },
    subjects: [
        { subject: 'sub-01', group: 'a', age: 20, hand: 1 },
        { subject: 'sub-02', group: 'b', age: 30, hand: 2 },
    ],
};

describe('useDashboardControls', () => {
    beforeEach(() => get.mockReset());

    it('does not ask for participants a signed-out viewer cannot read', async () => {
        mockApi(ok);
        const { result } = setup('/p', { _id: 'p', publishParticipantsInfo: false });
        await waitFor(() => expect(result.current.c.sessions).toEqual(['ses-1', 'ses-2']));
        expect(get.mock.calls.some(([url]) => String(url).includes('participant/'))).toBe(false);
        expect(result.current.c.participantsAvailable).toBe(false);
    });

    it('hides participants when the query fails with 401', async () => {
        mockApi(new Error('401'));
        const { result } = setup();
        await waitFor(() => expect(result.current.c.sessions).toEqual(['ses-1', 'ses-2']));
        expect(result.current.c.participantsAvailable).toBe(false);
        expect(result.current.c.columns).toEqual([]);
        expect(result.current.c.groupsFor(['01']).kind).toBe('none');
    });

    it('lists columns without subject ids and writes split to the URL', async () => {
        mockApi({
            columns: { group: {}, age: {} },
            subjects: [{ subject: 'sub-01', participant_id: 'x', group: 'a', age: 1 }],
        });
        const { result } = setup('/p?ses=ses-2');
        await waitFor(() => expect(result.current.c.participantsAvailable).toBe(true));
        expect(result.current.c.columns).toEqual(['group', 'age']);
        act(() => result.current.c.setSplitColumn('group'));
        expect(result.current.c.splitColumn).toBe('group');
        expect(result.current.search).toContain('split=group');
        expect(result.current.search).toContain('ses=ses-2');
    });

    it('applies filters in visibleSubjects', async () => {
        mockApi(ok);
        const { result } = setup();
        await waitFor(() => expect(result.current.c.participantsAvailable).toBe(true));
        act(() => result.current.c.setFilters([{ column: 'age', op: 'gt', value: 25 }]));
        expect(result.current.c.visibleSubjects(['01', '02'])).toEqual(['02']);
    });

    it('treats a malformed f param as no filters', async () => {
        mockApi(ok);
        const { result } = setup('/p?f=%7Bnope');
        await waitFor(() => expect(result.current.c.participantsAvailable).toBe(true));
        expect(result.current.c.filters).toEqual([]);
        expect(result.current.c.visibleSubjects(['01', '02'])).toEqual(['01', '02']);
    });

    it('groups a Levels column categorically', async () => {
        mockApi(ok);
        const { result } = setup('/p?split=hand');
        await waitFor(() => expect(result.current.c.participantsAvailable).toBe(true));
        expect(result.current.c.groupsFor(['01', '02']).kind).toBe('categorical');
    });

    it('omits ses from the URL when first', async () => {
        mockApi(ok);
        const { result } = setup('/p?ses=ses-2');
        await waitFor(() => expect(result.current.c.session).toBe('ses-2'));
        act(() => result.current.c.setSession('first'));
        expect(result.current.search).not.toContain('ses=');
        expect(result.current.c.session).toBe('first');
    });
});

describe('useDashboardControls URL validation', () => {
    beforeEach(() => get.mockReset());

    it('falls back to defaults for unknown session and split column', async () => {
        mockApi(ok);
        const { result } = setup('/p?ses=ses-9&split=nope');
        await waitFor(() => expect(result.current.c.columns).toContain('group'));
        expect(result.current.c.session).toBe('first');
        expect(result.current.c.splitColumn).toBeNull();
    });

    it('keeps session All', async () => {
        mockApi(ok);
        const { result } = setup('/p');
        await waitFor(() => expect(result.current.c.sessions).toEqual(['ses-1', 'ses-2']));
        act(() => result.current.c.setSession('all'));
        expect(result.current.search).toContain('ses=all');
        expect(result.current.c.session).toBe('all');
    });

    it('keeps valid session and split column', async () => {
        mockApi(ok);
        const { result } = setup('/p?ses=ses-2&split=group');
        await waitFor(() => expect(result.current.c.columns).toContain('group'));
        expect(result.current.c.session).toBe('ses-2');
        expect(result.current.c.splitColumn).toBe('group');
    });
});

describe('useDashboardControls participants access', () => {
    beforeEach(() => {
        get.mockReset();
        authState.value = { auth: { payload: { sub: 7 } } };
    });

    const askedForParticipants = () => get.mock.calls.some(([url]) => String(url).includes('participant/'));

    it.each([
        ['owner', { user_id: '7' }],
        ['admin', { admins: ['7'] }],
        ['member', { members: ['7'] }],
        ['guest', { guests: ['7'] }],
    ])('lets the project %s read participants without publishParticipantsInfo', async (_role, access) => {
        mockApi(ok);
        const { result } = setup('/p', { _id: 'p', publishParticipantsInfo: false, ...access });
        await waitFor(() => expect(result.current.c.participantsAvailable).toBe(true));
    });

    it('does not ask for participants for an unrelated signed-in user when they are not published', async () => {
        mockApi(ok);
        const { result } = setup('/p', { _id: 'p', publishParticipantsInfo: false, members: ['8'], guests: ['9'] });
        await waitFor(() => expect(result.current.c.sessions).toEqual(['ses-1', 'ses-2']));
        expect(askedForParticipants()).toBe(false);
    });
});

describe('useDashboardControls filter values', () => {
    beforeEach(() => get.mockReset());

    it('keeps a leading-zero string filter value matching the same string cell', async () => {
        mockApi({
            columns: { site: {} },
            subjects: [
                { subject: 'sub-01', site: '01' },
                { subject: 'sub-02', site: '02' },
            ],
        });
        const { result } = setup();
        await waitFor(() => expect(result.current.c.participantsAvailable).toBe(true));
        act(() => result.current.c.setFilters([{ column: 'site', op: 'eq', value: '01' }]));
        expect(result.current.c.visibleSubjects(['01', '02'])).toEqual(['01']);
    });
});

describe('useDashboardControls tag filters', () => {
    beforeEach(() => get.mockReset());

    const settings = { tags: { require: ['t1', 'gone'], exclude: ['t2'] } };

    it('keeps only saved tags that the card has when computing its default', async () => {
        mockApi(ok, settings);
        const { result } = setup();
        await waitFor(() => expect(result.current.c.savedTagFilter.require).toEqual(['t1', 'gone']));
        expect(result.current.c.defaultTagFilterFor(['t1', 't3'])).toEqual({ require: ['t1'], exclude: [] });
    });

    it('uses the default key when the URL has no tag filter, and the URL value when it has', async () => {
        mockApi(ok, settings);
        const { result } = setup('/p?tags.coverage=t3');
        await waitFor(() => expect(result.current.c.savedTagFilter.require).toEqual(['t1', 'gone']));
        expect(result.current.c.tagFilterKeyFor('coverage' as never, ['t1'])).toBe('t3');
        expect(result.current.c.tagFilterKeyFor('other' as never, ['t1', 't2'])).toBe('t1,-t2');
    });

    it('drops the URL parameter when the chosen filter equals the default and writes it otherwise', async () => {
        mockApi(ok, settings);
        const { result } = setup('/p?tags.coverage=t3');
        await waitFor(() => expect(result.current.c.savedTagFilter.require).toEqual(['t1', 'gone']));
        act(() =>
            result.current.c.setTagFilterFor('coverage' as never, ['t1', 't2'], { require: ['t1'], exclude: ['t2'] })
        );
        expect(result.current.search).not.toContain('tags.coverage');
        act(() =>
            result.current.c.setTagFilterFor('coverage' as never, ['t1', 't2'], { require: ['t2'], exclude: [] })
        );
        expect(result.current.search).toContain('tags.coverage=t2');
    });
});

describe('isFewIntegers', () => {
    const rowsOf = (values: (string | number)[]) => values.map((age, i) => ({ subject: `sub-${i}`, age }));

    it('is categorical for a few repeated integers', () => {
        expect(isFewIntegers(rowsOf([1, 2, 1, 2, 1, 2]), 'age')).toBe(true);
    });

    it('is numeric when most subjects have their own integer', () => {
        expect(isFewIntegers(rowsOf([20, 21, 22, 23, 24, 25]), 'age')).toBe(false);
    });

    it('is numeric with more than eight distinct integers even in a large project', () => {
        const ages = Array.from({ length: 100 }, (_, i) => i % 9);
        expect(isFewIntegers(rowsOf(ages), 'age')).toBe(false);
    });

    it('is numeric for non-integers and ignores missing cells', () => {
        expect(isFewIntegers(rowsOf([1.5, 1.5, 1.5, 1.5]), 'age')).toBe(false);
        expect(isFewIntegers(rowsOf([1, 1, 'n/a', 2, 2, 1]), 'age')).toBe(true);
        expect(isFewIntegers(rowsOf(['n/a', '']), 'age')).toBe(false);
    });
});
