import { describe, expect, it } from 'vitest';
import { percentChange } from './percentChange';

describe('percentChange', () => {
    it('percentChange is null without a previous value', () => {
        expect(percentChange(10, 0)).toBeNull();
        expect(percentChange(10, 8)).toBe(25);
        expect(percentChange(6, 8)).toBe(-25);
    });
});
