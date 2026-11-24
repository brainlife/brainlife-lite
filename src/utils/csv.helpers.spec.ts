import { describe, expect, it } from 'vitest';
import { toCsv } from './csv.helpers';

describe('toCsv', () => {
    it('writes a header and rows', () => {
        expect(
            toCsv(
                ['name', 'size'],
                [
                    ['a', 1],
                    ['b', 2],
                ]
            )
        ).toBe('name,size\na,1\nb,2\n');
    });

    it('quotes fields with commas, quotes or newlines', () => {
        expect(toCsv(['text'], [['a,b'], ['say "hi"'], ['two\nlines']])).toBe(
            'text\n"a,b"\n"say ""hi"""\n"two\nlines"\n'
        );
    });

    it('writes empty fields for null and undefined', () => {
        expect(toCsv(['a', 'b', 'c'], [[null, undefined, 0]])).toBe('a,b,c\n,,0\n');
    });
});
