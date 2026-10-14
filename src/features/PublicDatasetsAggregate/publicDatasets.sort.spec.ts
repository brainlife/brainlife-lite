import { describe, expect, it } from 'vitest';
import { PublicDataset } from './hooks/useGetPublicDatasets';
import { sortPublicDatasets } from './publicDatasets.sort';

function dataset(id: string, name: string, description = ''): PublicDataset {
    return {
        key: id,
        id,
        name,
        description,
        source: 'dandi',
        sourceLabel: 'DANDI',
        caption: '',
        href: '',
        datatypes: [],
    };
}

describe('dataset relevance', () => {
    it('ranks exact IDs, exact titles, title phrases, and descriptive mentions in that order', () => {
        const records = [
            dataset('author', 'A study', 'Contact: Mouse'),
            dataset('phrase', 'Mouse recordings'),
            dataset('title', 'Mouse'),
            dataset('mouse', 'Z study'),
        ];
        expect(sortPublicDatasets(records, 'relevance', 'MoUsE').map(({ id }) => id)).toEqual([
            'mouse',
            'title',
            'phrase',
            'author',
        ]);
        expect(records[0].id).toBe('author');
    });
    it('uses every search word and resolves relevance ties alphabetically', () => {
        const records = [
            dataset('b', 'Mouse study', 'NWB'),
            dataset('a', 'Mouse NWB recordings'),
            dataset('z', 'Z study', 'mouse nwb'),
        ];
        expect(sortPublicDatasets(records, 'relevance', 'mouse nwb')[0].id).toBe('a');
        expect(sortPublicDatasets(records, 'relevance').map(({ id }) => id)).toEqual(['a', 'b', 'z']);
    });
    it('honors explicit alphabetical sorting even when a query is supplied', () => {
        const records = [dataset('mouse', 'Z study'), dataset('2', 'A mouse study')];
        expect(sortPublicDatasets(records, 'name-asc', 'mouse')[0].id).toBe('2');
    });
});
