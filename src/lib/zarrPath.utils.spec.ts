import { describe, expect, it } from 'vitest';
import { extractZarrBasePath, getZarrContentType, parsePositionNumber, parseSliceNumber } from './zarrPath.utils';

describe('extractZarrBasePath', () => {
    it.each([
        ['CMC/PS-OCT/Moe/Zarr/Moe_151_153_new.zarr/Slice_152/', 'CMC/PS-OCT/Moe/Zarr/Moe_151_153_new.zarr/'],
        ['a.zarr/b.zarr/c', 'a.zarr/b.zarr/'],
        ['a.zarr', 'a.zarr'],
        ['plain/folder/', 'plain/folder/'],
    ])('%s → %s', (path, basePath) => {
        expect(extractZarrBasePath(path)).toBe(basePath);
    });
});

describe('parseSliceNumber', () => {
    it.each([
        ['Slice_152', 152],
        ['slice_007/', 7],
        ['Slice_', null],
        ['Pos2', null],
    ])('%s → %s', (name, sliceNumber) => {
        expect(parseSliceNumber(name)).toBe(sliceNumber);
    });
});

describe('parsePositionNumber', () => {
    it.each([
        ['Pos0', 0],
        ['scan_pos12', 12],
        ['Pos', null],
        ['Slice_3', null],
    ])('%s → %s', (name, positionNumber) => {
        expect(parsePositionNumber(name)).toBe(positionNumber);
    });
});

describe('getZarrContentType', () => {
    it.each([
        ['Slice_1', 'slice'],
        ['SLICE_22', 'slice'],
        ['Slice_1/', 'unknown'],
        ['scan_Pos3', 'position'],
        ['Pos3/', 'unknown'],
        ['image.zarr', 'unknown'],
    ] as const)('%s → %s', (name, contentType) => {
        expect(getZarrContentType(name)).toBe(contentType);
    });
});
