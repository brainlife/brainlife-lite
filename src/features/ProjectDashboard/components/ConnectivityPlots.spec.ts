import { describe, expect, it } from 'vitest';
import { rankNodes } from './ConnectivityPlots';

describe('rankNodes', () => {
    it('ranks by strength, or by |strength| for a group difference', () => {
        const strength = [1, -5, 3];
        const labels = ['a', 'b', 'c'];
        expect(rankNodes(strength, labels).map((node) => node.name)).toEqual(['c', 'a', 'b']);
        expect(rankNodes(strength, labels, true).map((node) => node.name)).toEqual(['b', 'c', 'a']);
    });
});
