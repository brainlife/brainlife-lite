import { describe, expect, it } from 'vitest';
import { IProject } from '@/domains/project/Project.model';
import { datatypeShares, summarizeDatatypes } from './datatypeSummary';
import { legacyBrainlifeStringToColor } from './datatypeDisplay';

const project = (overrides: Partial<IProject> & { _id: string }): IProject =>
    ({ stats: { datasets: {}, apps: [] }, ...overrides }) as IProject;

const hcp = project({
    _id: 'hcp',
    stats: {
        apps: [],
        datasets: {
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
    },
});
const ping = project({
    _id: 'ping',
    stats: {
        apps: [],
        datasets: {
            datatypes_detail: [{ _id: '3', type: 'dwi', size: 50, count: 2, subject_count: 2 }],
        },
    },
});

describe('summarizeDatatypes', () => {
    it('merges datatypes across projects, largest first, whether type is an id or an object', () => {
        expect(summarizeDatatypes([hcp, ping])).toEqual([
            { datatypeId: 'dwi', size: 110, count: 6, subjects: 7, projects: 2 },
            { datatypeId: 't1w', size: 40, count: 6, subjects: 5, projects: 1 },
        ]);
    });
});

describe('datatypeShares', () => {
    const datatype = (datatypeId: string, size: number) => ({ datatypeId, size, count: 1, subjects: 1, projects: 1 });
    const names = new Map([['dwi', 'neuro/dwi']]);
    const nameOf = (datatypeId: string) => names.get(datatypeId);

    it('returns nothing when there is no data', () => {
        expect(datatypeShares([], nameOf)).toEqual([]);
        expect(datatypeShares([datatype('dwi', 0)], nameOf)).toEqual([]);
    });

    it('names datatypes, falling back to the id, without a remainder when six or fewer', () => {
        expect(datatypeShares([datatype('dwi', 75), datatype('t1w', 25)], nameOf)).toEqual([
            { label: 'neuro/dwi', share: 0.75, color: legacyBrainlifeStringToColor('neuro/dwi') },
            { label: 't1w', share: 0.25, color: legacyBrainlifeStringToColor('t1w') },
        ]);
        const six = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => datatype(id, 10));
        expect(datatypeShares(six, nameOf).map((part) => part.label)).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);
    });

    it('keeps the largest six and joins the rest as other datatypes', () => {
        const eight = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((id) => datatype(id, 10));
        const shares = datatypeShares(eight, nameOf);
        expect(shares.map((part) => part.label)).toEqual(['a', 'b', 'c', 'd', 'e', 'f', 'other datatypes']);
        expect(shares[0].share).toBe(10 / 80);
        expect(shares[6]).toEqual({ label: 'other datatypes', share: 20 / 80, color: 'text.disabled' });
    });

    it('leaves out an empty remainder', () => {
        const parts = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => datatype(id, 10)).concat(datatype('g', 0));
        expect(datatypeShares(parts, nameOf).map((part) => part.label)).not.toContain('other datatypes');
    });
});
