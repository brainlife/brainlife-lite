import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/axios.config';
import useDashboardControls from './useDashboardControls';

vi.mock('@/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ auth: { payload: {} } }) }));

const get = vi.mocked(axiosInstance.get);

const summary = { hasSessions: true, sessions: ['ses-1', 'ses-2'], coverage: { subjects: ['01', '02'] } };

function mockApi(participants: unknown | Error) {
    get.mockImplementation(async (url: string) => {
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
