import { getConfigValueColor } from './BaseConfigTable.helpers';

describe('getConfigValueColor', () => {
    it.each([
        [true, 'blue'],
        [3, 'green'],
        ['text', 'orange'],
        ['', 'grey'],
        [undefined, 'grey'],
        [null, 'grey'],
    ])('colors %p as %s', (value, color) => {
        expect(getConfigValueColor(value)).toBe(color);
    });

    it('leaves other types uncolored', () => {
        expect(getConfigValueColor({})).toBeUndefined();
    });
});
