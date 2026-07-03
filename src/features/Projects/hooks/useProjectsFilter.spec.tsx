import { IProject } from '@models/Project.model';
import { act, renderHook } from '@testing-library/react';
import useProjectsFilter, { filterProjectsByName, useMyProjectsFilter } from './useProjectsFilter';

function buildProject(overrides: Partial<IProject> = {}): IProject {
    return {
        _id: 'project-1',
        name: 'Alpha Project',
        ...overrides,
    } as IProject;
}

const sampleProjects: IProject[] = [
    buildProject({ _id: '1', name: 'Zeta Study' }),
    buildProject({ _id: '2', name: 'Alpha Pipeline' }),
    buildProject({ _id: '3', name: 'Beta Analysis' }),
];

describe('filterProjectsByName', () => {
    it('returns all projects when search is empty', () => {
        expect(filterProjectsByName(sampleProjects, '')).toEqual(sampleProjects);
    });

    it('returns all projects when search is whitespace only', () => {
        expect(filterProjectsByName(sampleProjects, '   ')).toEqual(sampleProjects);
    });

    it('filters by name with case insensitivity', () => {
        expect(filterProjectsByName(sampleProjects, 'ALPHA').map((project) => project._id)).toEqual(['2']);
    });

    it('trims search text before matching', () => {
        expect(filterProjectsByName(sampleProjects, '  beta  ').map((project) => project._id)).toEqual(['3']);
    });

    it('returns an empty list when nothing matches', () => {
        expect(filterProjectsByName(sampleProjects, 'nonexistent')).toEqual([]);
    });
});

describe('useProjectsFilter', () => {
    it('returns all projects when no search term is set', () => {
        const { result } = renderHook(() => useProjectsFilter(sampleProjects));

        expect(result.current.filteredProjects.map((project) => project._id)).toEqual(['1', '2', '3']);
    });

    it('filters projects by search term', () => {
        const { result } = renderHook(() => useProjectsFilter(sampleProjects));

        act(() => {
            result.current.setSearchTerm('alpha');
        });

        expect(result.current.filteredProjects.map((project) => project._id)).toEqual(['2']);
    });

    it('returns an empty list when nothing matches the search term', () => {
        const { result } = renderHook(() => useProjectsFilter(sampleProjects));

        act(() => {
            result.current.setSearchTerm('nonexistent');
        });

        expect(result.current.filteredProjects).toEqual([]);
    });
});

describe('useMyProjectsFilter', () => {
    const ownedProjects = [buildProject({ _id: 'owned-1', name: 'Owned Alpha' })];
    const memberOfProjects = [buildProject({ _id: 'member-1', name: 'Member Beta' })];
    const guestOfProjects = [buildProject({ _id: 'guest-1', name: 'Guest Gamma' })];

    it('returns all sections when no search term is set', () => {
        const { result } = renderHook(() =>
            useMyProjectsFilter({
                owned: ownedProjects,
                memberOf: memberOfProjects,
                guestOf: guestOfProjects,
            })
        );

        expect(result.current.filteredProjects.owned.map((project) => project._id)).toEqual(['owned-1']);
        expect(result.current.filteredProjects.memberOf.map((project) => project._id)).toEqual(['member-1']);
        expect(result.current.filteredProjects.guestOf.map((project) => project._id)).toEqual(['guest-1']);
    });

    it('filters each section independently by search term', () => {
        const { result } = renderHook(() =>
            useMyProjectsFilter({
                owned: ownedProjects,
                memberOf: memberOfProjects,
                guestOf: guestOfProjects,
            })
        );

        act(() => {
            result.current.setSearchTerm('beta');
        });

        expect(result.current.filteredProjects.owned).toEqual([]);
        expect(result.current.filteredProjects.memberOf.map((project) => project._id)).toEqual(['member-1']);
        expect(result.current.filteredProjects.guestOf).toEqual([]);
    });

    it('can match projects across multiple sections with the same search term', () => {
        const { result } = renderHook(() =>
            useMyProjectsFilter({
                owned: [buildProject({ _id: 'owned-1', name: 'Shared Name' })],
                memberOf: [buildProject({ _id: 'member-1', name: 'Shared Name' })],
                guestOf: [buildProject({ _id: 'guest-1', name: 'Different Name' })],
            })
        );

        act(() => {
            result.current.setSearchTerm('shared');
        });

        expect(result.current.filteredProjects.owned.map((project) => project._id)).toEqual(['owned-1']);
        expect(result.current.filteredProjects.memberOf.map((project) => project._id)).toEqual(['member-1']);
        expect(result.current.filteredProjects.guestOf).toEqual([]);
    });
});
