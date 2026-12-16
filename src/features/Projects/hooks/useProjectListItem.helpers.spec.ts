import { IDatatypesMap } from '@/domains/datatype/datatypeQueries';
import { IProject } from '@/domains/project/Project.model';
import { describe, expect, it } from 'vitest';
import {
    formatProjectDate,
    getProjectMembershipRole,
    resolveProjectAppNames,
    resolveProjectDatatypes,
} from './useProjectListItem.helpers';

type Stats = IProject['stats'];

const asStats = (stats: unknown) => stats as Stats;

describe('getProjectMembershipRole', () => {
    const project = { user_id: 'u1', admins: ['a1'], members: ['m1'], guests: ['g1'] } as unknown as IProject;

    it.each([
        ['u1', 'owner'],
        ['a1', 'admin'],
        ['m1', 'member'],
        ['g1', 'guest'],
        ['other', null],
        [undefined, null],
    ])('maps %s to %s', (sub, role) => {
        expect(getProjectMembershipRole(project, sub)).toBe(role);
    });

    it('returns null when signed out, even for a project with no owner', () => {
        expect(getProjectMembershipRole({} as unknown as IProject, undefined)).toBeNull();
    });

    it('prefers owner over other roles', () => {
        const both = { ...project, admins: ['u1'] } as unknown as IProject;
        expect(getProjectMembershipRole(both, 'u1')).toBe('owner');
    });

    it('returns null when role lists are missing', () => {
        expect(getProjectMembershipRole({ user_id: 'x' } as unknown as IProject, 'u1')).toBeNull();
    });
});

describe('formatProjectDate', () => {
    it('returns undefined for missing or invalid dates', () => {
        expect(formatProjectDate(undefined)).toBeUndefined();
        expect(formatProjectDate('')).toBeUndefined();
        expect(formatProjectDate('not a date')).toBeUndefined();
    });

    it('formats a valid date with year, short month and day', () => {
        const formatted = formatProjectDate('2024-03-15T12:00:00Z');
        expect(formatted).toContain('2024');
        expect(formatted).toContain('15');
        expect(formatted).toBe(
            new Date('2024-03-15T12:00:00Z').toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
            })
        );
    });
});

describe('resolveProjectDatatypes', () => {
    const datatypesMap: IDatatypesMap = new Map([
        ['t1', { datatype: { _id: 't1', name: 'T1' }, datatypeTags: [] }],
        ['bold', { datatype: { _id: 'bold', name: 'bold' }, datatypeTags: [] }],
    ]);

    it('returns an empty list with no stats', () => {
        expect(resolveProjectDatatypes(undefined, undefined, datatypesMap)).toEqual([]);
    });

    it('prefers the map entry, falls back to a named inline type, and skips unknown ids', () => {
        const stats = asStats({
            datasets: {
                datatypes_detail: [
                    { type: 't1' },
                    { type: { _id: 'inline', name: 'Inline' } },
                    { type: { _id: 'unnamed' } },
                    { type: 'missing' },
                    { type: 't1' },
                ],
                datatypes: ['bold', 'bold', 'nope', ''],
            },
        });
        expect(
            resolveProjectDatatypes(stats.datasets.datatypes_detail, stats.datasets.datatypes, datatypesMap).map(
                (datatype) => datatype._id
            )
        ).toEqual(['bold', 'inline', 't1']);
    });

    it('sorts case-insensitively by name', () => {
        const stats = asStats({ datasets: { datatypes: ['t1', 'bold'] } });
        expect(
            resolveProjectDatatypes(stats.datasets.datatypes_detail, stats.datasets.datatypes, datatypesMap).map(
                (datatype) => datatype.name
            )
        ).toEqual(['bold', 'T1']);
    });
});

describe('resolveProjectAppNames', () => {
    it('returns an empty list with no stats', () => {
        expect(resolveProjectAppNames(undefined)).toEqual([]);
    });

    it('names apps from app, task, or an id fallback, de-duplicated and sorted', () => {
        const stats = asStats({
            apps: [
                { app: { _id: 'a1', name: 'zeta' }, task: { _id: 't1', name: 'ignored' } },
                { app: { _id: 'a1', name: 'duplicate' } },
                { app: 'a2', task: { _id: 't2', name: 'Alpha' } },
                { app: { _id: 'abcdef123456' }, task: {} },
                { _id: 'only-entry-id', app: undefined, task: undefined },
                { app: undefined, task: undefined },
            ],
        });
        expect(resolveProjectAppNames(stats.apps)).toEqual(['Alpha', 'App 123456', 'App try-id', 'zeta']);
    });

    it('names an entry that has a task id but no app id from the task', () => {
        const stats = asStats({
            apps: [
                { _id: 'entry-111111', task: { _id: 'task-abcdef', name: 'Task name' } },
                { _id: 'entry-222222', task: { _id: 'task-fedcba' } },
            ],
        });
        expect(resolveProjectAppNames(stats.apps)).toEqual(['App fedcba', 'Task name']);
    });
});
