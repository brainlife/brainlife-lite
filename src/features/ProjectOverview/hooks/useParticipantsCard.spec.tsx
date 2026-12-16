import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/app/axios.config';
import type { IParticipants } from '@/domains/project/useGetParticipantsByProjectId';
import { GROUP_COLORS } from '../components/ProjectDashboard.consts';
import { deriveParticipantsPanels, keyColumns, participantColumns, useParticipantsCard } from './useParticipantsCard';

const authState = vi.hoisted(() => ({ value: { auth: { payload: { sub: 1 } as { sub?: number } } } }));
vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
vi.mock('@/app/AuthContext', () => ({ useAuth: () => authState.value }));
const mockGet = vi.mocked(axiosInstance.get);

const participants: IParticipants = {
    columns: { group: { Levels: { patient: 'Patient', control: 'Control' } }, age: {}, sex: {}, site: {}, bmi: {} },
    subjects: [
        { participant_id: 'sub-01', group: 'patient', age: 30, sex: 'F', site: 'A', bmi: 21.5 },
        { participant_id: 'sub-02', group: 'control', age: 40, sex: 'M', site: 'B', bmi: 22.5 },
        { participant_id: 'sub-03', group: 'patient', age: 50, sex: 'F', site: 'A', bmi: 23.5 },
    ],
};

describe('participantColumns and keyColumns', () => {
    it('lists the sidecar columns, or the first row keys, without the subject ids', () => {
        expect(participantColumns(participants)).toEqual(['group', 'age', 'sex', 'site', 'bmi']);
        expect(participantColumns({ columns: {}, subjects: [{ participant_id: 'sub-01', age: 1 }] })).toEqual(['age']);
        expect(participantColumns(undefined)).toEqual([]);
    });
    it('keeps two numeric and two categorical columns, in column order', () => {
        expect(keyColumns(['group', 'age', 'sex', 'site', 'bmi', 'iq'], new Set(['group', 'sex', 'site']))).toEqual([
            'group',
            'age',
            'sex',
            'bmi',
        ]);
    });
});

describe('deriveParticipantsPanels', () => {
    it('without a group-by column plots everyone as one "all" group', () => {
        const { groups, panels } = deriveParticipantsPanels(participants, null);
        expect(groups).toEqual([{ label: 'all', color: GROUP_COLORS[0], subjects: ['01', '02', '03'] }]);
        expect(panels.map((panel) => [panel.column, panel.kind, panel.grouped])).toEqual([
            ['group', 'categorical', false],
            ['age', 'numeric', false],
            ['sex', 'categorical', false],
            ['bmi', 'numeric', false],
        ]);
    });
    it('colours every panel by the group-by column', () => {
        const { groups, panels } = deriveParticipantsPanels(participants, 'group');
        // named as the sidecar's Levels name them
        expect(groups.map((group) => group.label)).toEqual(['Patient', 'Control']);
        expect(panels.every((panel) => panel.grouped)).toBe(true);
        const age = panels.find((panel) => panel.column === 'age');
        expect(age?.kind === 'numeric' && age.series.map((s) => [s.label, s.values])).toEqual([
            ['Patient', [30, 50]],
            ['Control', [40]],
        ]);
    });
    it('ignores a numeric group-by column', () => {
        expect(deriveParticipantsPanels(participants, 'age').groups.map((group) => group.label)).toEqual(['all']);
    });
});

function wrapper(project: object) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    client.setQueryData(['projects', 'details', 'p'], { _id: 'p', ...project });
    return ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
}

describe('useParticipantsCard', () => {
    beforeEach(() => {
        mockGet.mockReset();
        mockGet.mockResolvedValue({ data: participants });
        authState.value = { auth: { payload: { sub: 1 } } };
    });

    it('loads participants.tsv for a member, who may also read the tables', async () => {
        const { result } = renderHook(() => useParticipantsCard('p'), {
            wrapper: wrapper({ admins: [], members: ['1'] }),
        });
        await waitFor(() => expect(result.current.subjectCount).toBe(3));
        expect(result.current).toMatchObject({ canReadParticipants: true, canReadTables: true });
        expect(String(mockGet.mock.calls[0][0])).toMatch(/participant\/p$/);
        expect(result.current.groupByOptions).toEqual(['group', 'sex', 'site']);
    });

    it('loads participants.tsv for a visitor only when the project publishes it, and never the tables', async () => {
        authState.value = { auth: { payload: {} } };
        const hidden = renderHook(() => useParticipantsCard('p'), { wrapper: wrapper({ admins: [], members: [] }) });
        expect(hidden.result.current.canReadParticipants).toBe(false);
        expect(mockGet).not.toHaveBeenCalled();

        const published = renderHook(() => useParticipantsCard('p'), {
            wrapper: wrapper({ admins: [], members: [], publishParticipantsInfo: true }),
        });
        await waitFor(() => expect(published.result.current.subjectCount).toBe(3));
        expect(published.result.current.canReadTables).toBe(false);
    });

    it('splits phenotype subjects like the participants once a group-by column is picked', async () => {
        const { result } = renderHook(() => useParticipantsCard('p'), {
            wrapper: wrapper({ admins: ['1'], members: [] }),
        });
        await waitFor(() => expect(result.current.subjectCount).toBe(3));
        expect(result.current.groups).toEqual([]);
        expect(result.current.splitFor(['02', '09'])).toEqual([
            { label: 'all', color: GROUP_COLORS[0], subjects: ['02', '09'] },
        ]);
        act(() => result.current.setGroupBy('group'));
        expect(result.current.groupBy).toBe('group');
        expect(result.current.splitFor(['02', '09']).map((group) => [group.label, group.subjects])).toEqual([
            ['Control', ['02']],
            ['missing', ['09']],
        ]);
    });
});
