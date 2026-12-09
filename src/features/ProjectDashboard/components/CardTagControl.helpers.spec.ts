import { nextTagFilter, tagStateOf } from './CardTagControl.helpers';

describe('tagStateOf', () => {
    const filter = { require: ['a'], exclude: ['b'] };

    it('reports required, excluded and unused tags', () => {
        expect(tagStateOf(filter, 'a')).toBe('require');
        expect(tagStateOf(filter, 'b')).toBe('exclude');
        expect(tagStateOf(filter, 'c')).toBe('off');
    });
});

describe('nextTagFilter', () => {
    it('cycles a tag from off to require to exclude to off', () => {
        const required = nextTagFilter({ require: [], exclude: [] }, 'a');
        expect(required).toEqual({ require: ['a'], exclude: [] });
        const excluded = nextTagFilter(required, 'a');
        expect(excluded).toEqual({ require: [], exclude: ['a'] });
        expect(nextTagFilter(excluded, 'a')).toEqual({ require: [], exclude: [] });
    });

    it('leaves other tags alone', () => {
        expect(nextTagFilter({ require: ['x'], exclude: ['y'] }, 'a')).toEqual({ require: ['x', 'a'], exclude: ['y'] });
    });
});
