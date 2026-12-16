import { IProject } from '@/domains/project/Project.model';
import { renderHook } from '@testing-library/react';
import { getChartColorForTaskStatus } from '@/domains/task/useTaskStatusColor';
import { ETaskStatus } from '@/domains/task/Task.model';
import { useProjectListItem } from './useProjectListItem';

vi.mock('@/app/AuthContext', () => ({
    useAuth: () => ({ auth: { payload: { sub: 'admin-1' } } }),
}));

vi.mock('@/domains/datatype/datatypeQueries', () => ({
    datatypeQueries: {
        datatypeMap: () => ({ queryKey: ['datatypes', 'map'], queryFn: async () => new Map() }),
    },
}));

const queryState = vi.hoisted(() => ({ data: undefined as unknown }));

vi.mock('@tanstack/react-query', () => ({
    useQuery: () => ({ data: queryState.data }),
}));

vi.mock('@mui/material', () => ({
    useMediaQuery: () => false,
}));

const buildProject = (overrides: Partial<IProject>) => ({ ...overrides }) as IProject;

describe('useProjectListItem', () => {
    beforeEach(() => {
        queryState.data = undefined;
    });

    it('derives counts and labels from project stats', () => {
        const project = buildProject({
            access: 'private',
            listed: true,
            admins: ['admin-1'],
            agreements: [{}, {}] as IProject['agreements'],
            noPublicResource: true,
            stats: {
                datasets: { subject_count: 4, count: 9, size: 100 },
                rules: { active: 2, inactive: 3 },
                apps: [],
                instances: { finished: 5, failed: 0 },
            } as unknown as IProject['stats'],
        });
        const { result } = renderHook(() => useProjectListItem(project));
        expect(result.current).toMatchObject({
            subjectCount: 4,
            dataObjectCount: 9,
            dataObjectSize: 100,
            rulesCount: 5,
            agreementCount: 2,
            canUsePublicResources: false,
            isPrivate: true,
            accessLabel: 'Private · Listed',
            membershipRole: 'admin',
            chipOrientation: 'vertical',
            isMediumOrSmaller: false,
        });
        expect(result.current.statuses).toHaveLength(1);
        expect(result.current.statuses[0]).toMatchObject({ label: 'Finished', value: 5 });
    });

    it('uses defaults for a public project with no stats', () => {
        const { result } = renderHook(() => useProjectListItem(buildProject({ access: 'public' })));
        expect(result.current).toMatchObject({
            subjectCount: 0,
            rulesCount: 0,
            agreementCount: 0,
            canUsePublicResources: true,
            accessLabel: 'Public',
            membershipRole: null,
            datatypes: [],
            apps: [],
            statuses: [],
        });
    });

    it('labels an unlisted private project', () => {
        const { result } = renderHook(() => useProjectListItem(buildProject({ access: 'private' })));
        expect(result.current.accessLabel).toBe('Private');
    });

    it('formats the update date for a valid date', () => {
        const { result } = renderHook(() =>
            useProjectListItem(buildProject({ update_date: '2024-03-15T12:00:00Z' } as Partial<IProject>))
        );
        expect(result.current.updatedLabel).toContain('2024');
        const { result: missing } = renderHook(() => useProjectListItem(buildProject({})));
        expect(missing.current.updatedLabel).toBeUndefined();
    });

    it('resolves datatypes from the datatype map', () => {
        queryState.data = new Map([['t1', { datatype: { _id: 't1', name: 'T1' }, datatypeTags: [] }]]);
        const project = buildProject({
            stats: { datasets: { datatypes: ['t1'] } } as unknown as IProject['stats'],
        });
        const { result } = renderHook(() => useProjectListItem(project));
        expect(result.current.datatypes.map((datatype) => datatype._id)).toEqual(['t1']);
    });

    it('colors each status by its task status', () => {
        const project = buildProject({
            stats: { instances: { failed: 2, running: 1 } } as unknown as IProject['stats'],
        });
        const { result } = renderHook(() => useProjectListItem(project));
        expect(result.current.statuses).toEqual([
            { label: 'Failed', value: 2, color: getChartColorForTaskStatus('failed' as ETaskStatus) },
            { label: 'Running', value: 1, color: getChartColorForTaskStatus('running' as ETaskStatus) },
        ]);
    });
});
