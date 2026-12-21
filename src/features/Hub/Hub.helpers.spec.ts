import { IProject } from '@/domains/project/Project.model';
import { describe, expect, it } from 'vitest';
import {
    attentionItems,
    downResources,
    projectsWithUnacceptedAgreements,
    skaiSuggestions,
    summarizeProjects,
} from './Hub.helpers';

const project = (overrides: Partial<IProject> & { _id: string }): IProject =>
    ({ stats: { datasets: {}, apps: [] }, ...overrides }) as IProject;

const hcp = project({
    _id: 'hcp',
    update_date: '2026-11-20',
    stats: {
        apps: [],
        datasets: {
            size: 100,
            count: 10,
            subject_count: 5,
            datatypes_detail: [
                { _id: '1', type: 'dwi', size: 60, count: 4, subject_count: 5 },
                {
                    _id: '2',
                    type: { _id: 't1w', name: 'neuro/anat/t1w', desc: '' },
                    size: 40,
                    count: 6,
                    subject_count: 5,
                },
            ],
        },
        resources: [
            { resource_id: 'quartz', name: 'quartz', total_walltime: 7_200_000, count: 3 },
            { resource_id: 'aws', name: 'AWS', total_walltime: 3_600_000, count: 1 },
        ],
    },
});
const ping = project({
    _id: 'ping',
    update_date: '2026-11-22',
    stats: {
        apps: [],
        datasets: {
            size: 50,
            count: 2,
            subject_count: 2,
            datatypes_detail: [{ _id: '3', type: 'dwi', size: 50, count: 2, subject_count: 2 }],
        },
        resources: [{ resource_id: 'quartz', name: 'quartz', total_walltime: 3_600_000, count: 2 }],
    },
});

describe('summarizeProjects', () => {
    it('sums sizes, datasets, subjects and walltime hours', () => {
        expect(summarizeProjects([hcp, ping])).toEqual({
            projects: 2,
            size: 150,
            datasets: 12,
            subjects: 7,
            computeHours: 4,
        });
    });
});

describe('attention helpers', () => {
    it('projectsWithUnacceptedAgreements keeps projects with any agreement the user has not accepted', () => {
        const withAgreements = project({ _id: 'a', agreements: [{ _id: 'x' }, { _id: 'y' }] });
        const accepted = project({ _id: 'b', agreements: [{ _id: 'x' }] });
        const none = project({ _id: 'c' });
        expect(
            projectsWithUnacceptedAgreements([withAgreements, accepted, none], { x: true }).map((p) => p._id)
        ).toEqual(['a']);
    });

    it('downResources keeps used, active resources that are not ok', () => {
        const resources = [
            { _id: 'quartz', status: 'ok', active: true },
            { _id: 'osg', status: 'failed', active: true },
            { _id: 'old', status: 'failed', active: false },
            { _id: 'other', status: 'failed', active: true },
        ];
        expect(downResources(resources, new Set(['quartz', 'osg', 'old'])).map((r) => r._id)).toEqual(['osg']);
    });
});

describe('attentionItems', () => {
    const now = new Date('2026-11-30T12:00:00Z');
    const withAgreement = project({ _id: 'shared', name: 'Shared', agreements: [{ _id: 'agr1' }] } as never);
    const used = project({
        _id: 'used',
        name: 'Used',
        group_id: 7,
        stats: {
            datasets: {},
            apps: [],
            resources: [{ resource_id: 'r1', name: 'Cluster', total_walltime: 1, count: 1 }],
        },
    } as never);

    it('lists failed runs, then agreements to accept, then resources that are down', () => {
        const items = attentionItems({
            projects: [used],
            memberProjects: [withAgreement],
            failures: [{ service: 'org/app', groupId: 7, count: 2, lastFailed: '2026-11-30T09:00:00Z' }],
            apps: [{ github: 'org/app', name: 'My App' }],
            userAgreements: {},
            resources: [{ _id: 'r1', name: 'Cluster', status: 'failed', lastok_date: '2026-11-28T12:00:00Z' }],
            now,
        });
        expect(items.map((item) => [item.severity, item.title, item.detail, item.to])).toEqual([
            ['error', 'My App failed 2 times', 'Used · 3 h ago', '/projects/used/processing/processes'],
            ['warning', 'Data agreement not accepted', 'Shared · required to access its data', '/projects/shared'],
            ['error', 'Resource Cluster is failed', 'Last OK 2 days ago', '/resources/r1'],
        ]);
    });

    it('leaves the project name out on a project dashboard', () => {
        const items = attentionItems({
            projects: [used],
            memberProjects: [used],
            failures: [{ service: 'org/app', groupId: 7, count: 1, lastFailed: '2026-11-30T09:00:00Z' }],
            apps: [{ github: 'org/app', name: 'My App' }],
            userAgreements: {},
            resources: [{ _id: 'r1', name: 'Cluster', status: 'failed' }],
            now,
            projectScoped: true,
        });
        expect(items.map((item) => item.detail)).toEqual(['3 h ago', 'Used by this project']);
    });

    it('says a resource never seen up is used by the projects outside a project dashboard', () => {
        const [item] = attentionItems({
            projects: [used],
            memberProjects: [],
            failures: [],
            apps: [],
            userAgreements: {},
            resources: [{ _id: 'r1', name: 'Cluster', status: 'failed' }],
            now,
        });
        expect(item.detail).toBe('Used by your projects');
    });

    it('names an unknown app by its repository and is empty when nothing needs attention', () => {
        const [failure] = attentionItems({
            projects: [],
            memberProjects: [],
            failures: [{ service: 'org/unknown', groupId: undefined, count: 1, lastFailed: '2026-11-30T11:50:00Z' }],
            apps: [],
            userAgreements: {},
            resources: [],
            now,
        });
        expect(failure).toMatchObject({
            title: 'unknown failed 1 time',
            detail: 'Project · just now',
            to: '/projects?scope=mine',
        });
        expect(
            attentionItems({
                projects: [],
                memberProjects: [],
                failures: [],
                apps: [],
                userAgreements: {},
                resources: [],
                now,
            })
        ).toEqual([]);
    });
});

describe('skaiSuggestions', () => {
    it('asks about the latest failed app first, or about failures in general', () => {
        expect(skaiSuggestions('Align T1 to ACPC')[0]).toBe('Why did Align T1 to ACPC fail this week?');
        expect(skaiSuggestions(undefined)[0]).toBe('Did any of my runs fail this week?');
        expect(skaiSuggestions(undefined)).toHaveLength(3);
    });
});
