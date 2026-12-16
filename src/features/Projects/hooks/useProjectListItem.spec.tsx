import { IProject } from '@/domains/project/Project.model';
import { renderHook } from '@testing-library/react';
import { useProjectListItem } from './useProjectListItem';

vi.mock('@/app/AuthContext', () => ({
    useAuth: () => ({ auth: { payload: { sub: 'admin-1' } } }),
}));

vi.mock('@/domains/datatype/datatypeQueries', () => ({
    datatypeQueries: {
        datatypeMap: () => ({ queryKey: ['datatypes', 'map'], queryFn: async () => new Map() }),
    },
}));

vi.mock('@tanstack/react-query', () => ({
    useQuery: () => ({ data: undefined }),
}));

vi.mock('@mui/material', () => ({
    useMediaQuery: () => false,
}));

const buildProject = (overrides: Partial<IProject>) => ({ ...overrides }) as IProject;

describe('useProjectListItem', () => {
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
});
