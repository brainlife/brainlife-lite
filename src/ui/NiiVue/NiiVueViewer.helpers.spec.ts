import { describe, expect, it } from 'vitest';
import { assignTractColors, formatBytes } from './NiiVueViewer.helpers';

describe('formatBytes', () => {
    it('formats by magnitude', () => {
        expect(formatBytes()).toBe('');
        expect(formatBytes(2048)).toBe('2 KB');
        expect(formatBytes(1024 ** 2)).toBe('1 MB');
        expect(formatBytes(1024 ** 3)).toBe('1.0 GB');
        expect(formatBytes(1024 ** 2 - 1)).toBe('1024 KB');
        expect(formatBytes(5 * 1024 ** 2)).toBe('5 MB');
        expect(formatBytes(1.5 * 1024 ** 3)).toBe('1.5 GB');
    });
});

describe('assignTractColors', () => {
    const sources = [
        { url: '/a', name: 'a.tck' },
        { url: '/b', name: 'b.tck' },
    ];

    it('assigns colors when there are several tracts', () => {
        const colored = assignTractColors(sources, 'Tracts');
        expect(colored[0].rgba255).toHaveLength(4);
        expect(colored[0].rgba255).not.toEqual(colored[1].rgba255);
    });

    it('leaves a single tract uncolored and keeps an explicit color', () => {
        expect(assignTractColors([sources[0]], 'Tracts')[0].rgba255).toBeUndefined();
        const explicit = { url: '/c', name: 'c.tck', rgba255: [1, 2, 3, 255] as [number, number, number, number] };
        expect(assignTractColors([explicit, sources[1]], 'Tracts')[0].rgba255).toEqual([1, 2, 3, 255]);
    });

    it('skips non-tract meshes in other collections', () => {
        const meshes = [
            { url: '/m', name: 'surface.gii' },
            { url: '/n', name: 'n.gii' },
        ];
        expect(assignTractColors(meshes, 'Surfaces')).toEqual(meshes);
    });

    it('colors tract files in any collection but non-tract files only inside Tracts', () => {
        const meshes = [
            { url: '/a.tck', name: 'a.tck' },
            { url: '/b.gii', name: 'b.gii' },
            { url: '/c.tck', name: 'c.tck' },
        ];
        const otherCollection = assignTractColors(meshes, 'Surfaces');
        expect(otherCollection[0].rgba255).toHaveLength(4);
        expect(otherCollection[1].rgba255).toBeUndefined();
        expect(otherCollection[2].rgba255).toHaveLength(4);
        const tractCollection = assignTractColors(meshes, 'Tracts');
        expect(tractCollection[1].rgba255).toHaveLength(4);
    });
});
