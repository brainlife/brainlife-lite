import { IApp } from '@/domains/app/App.model';
import { IDatatypesMap } from '@/domains/datatype/datatypeQueries';
import { IPublication } from '@/domains/publication/Publication.model';
import { describe, expect, it } from 'vitest';
import {
    formatPublicationCreateDate,
    getPublicationDatatypes,
    resolvePublicationApps,
} from './PublicationListItem.helpers';

const publication = (releases: unknown[]) => ({ releases }) as unknown as IPublication;

describe('getPublicationDatatypes', () => {
    it('dedupes by id, prefers the shared datatype record and sorts by name', () => {
        const result = getPublicationDatatypes(
            publication([
                { sets: [{ datatype: { _id: 'b', name: 'zeta' } }, { datatype: { _id: 'a', name: 'old alpha' } }] },
                { sets: [{ datatype: { _id: 'a', name: 'dup' } }, { datatype: {} }] },
            ]),
            new Map([['a', { datatype: { _id: 'a', name: 'alpha' }, datatypeTags: [] }]]) as IDatatypesMap
        );
        expect(result.map((datatype) => datatype.name)).toEqual(['alpha', 'zeta']);
    });

    it('falls back to the embedded datatype without a map', () => {
        const result = getPublicationDatatypes(
            publication([{ sets: [{ datatype: { _id: 'a', name: 'x' } }] }]),
            undefined
        );
        expect(result).toEqual([{ _id: 'a', name: 'x' }]);
    });

    it('keeps the first embedded copy of a datatype and skips sets without one', () => {
        const result = getPublicationDatatypes(
            publication([
                { sets: [{}, { datatype: { _id: 'a', name: 'first' } }, { datatype: { _id: 'a', name: 'second' } }] },
            ]),
            undefined
        );
        expect(result).toEqual([{ _id: 'a', name: 'first' }]);
    });

    it('treats names that differ only in case as equal when sorting', () => {
        const result = getPublicationDatatypes(
            publication([
                { sets: [{ datatype: { _id: 'upper', name: 'A' } }, { datatype: { _id: 'lower', name: 'a' } }] },
            ]),
            undefined
        );
        expect(result.map((datatype) => datatype._id)).toEqual(['upper', 'lower']);
    });
});

describe('resolvePublicationApps', () => {
    it('splits known apps (sorted by label) from the count of private ones', () => {
        const appsMap = new Map([
            ['1', { _id: '1', name: 'Zed' }],
            ['2', { _id: '2', name: 'Alpha' }],
        ]) as unknown as Map<string, IApp>;
        const { resolvedApps, privateAppCount } = resolvePublicationApps(
            publication([{ apps: [{ app: '1' }, { app: '2' }, { app: '3' }] }]),
            appsMap
        );
        expect(resolvedApps.map((app) => app._id)).toEqual(['2', '1']);
        expect(privateAppCount).toBe(1);
    });
});

describe('formatPublicationCreateDate', () => {
    it('says the date is unavailable when it is missing or invalid', () => {
        expect(formatPublicationCreateDate(undefined)).toBe('Date unavailable');
        expect(formatPublicationCreateDate('not a date')).toBe('Date unavailable');
    });

    it('formats a valid date with a short month', () => {
        expect(formatPublicationCreateDate('2024-06-15T12:00:00Z')).toMatch(/2024/);
        expect(formatPublicationCreateDate('2024-06-15T12:00:00Z')).toBe(
            new Date('2024-06-15T12:00:00Z').toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
            })
        );
    });
});
