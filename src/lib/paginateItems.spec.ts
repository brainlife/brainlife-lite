import { describe, expect, it } from 'vitest';
import { paginateItems } from './paginateItems';

describe('paginateItems', () => {
    it('returns the requested page', () => {
        expect(paginateItems(['a', 'b', 'c'], 1, 2)).toEqual(['c']);
    });
});
