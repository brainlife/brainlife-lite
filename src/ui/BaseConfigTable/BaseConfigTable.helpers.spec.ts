import { getConfigValueColor } from './BaseConfigTable.helpers';

describe('getConfigValueColor', () => {
    it.each([
        [true, '#0000ff'],
        [3, '#008000'],
        ['text', '#ffa500'],
        ['', '#808080'],
        [undefined, '#808080'],
        [null, '#808080'],
    ])('colors %p as %s', (value, color) => {
        expect(getConfigValueColor(value)).toBe(color);
    });

    it('leaves other types uncolored', () => {
        expect(getConfigValueColor({})).toBeUndefined();
    });
});
