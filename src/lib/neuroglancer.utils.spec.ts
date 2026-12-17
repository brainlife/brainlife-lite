import { describe, expect, it } from 'vitest';
import {
    extractLayerName,
    generateNeuroglancerUrl,
    generateNiftiNeuroglancerUrl,
    generateZarrNeuroglancerUrl,
    isNiftiFile,
    isZarrFile,
} from './neuroglancer.utils';

const stateOf = (viewerUrl: string) => JSON.parse(decodeURIComponent(viewerUrl.split('#!')[1]));

describe('extractLayerName', () => {
    it.each([
        ['https://example.org/a/brain.nii.gz|gzip:|nifti:', 'brain.nii.gz'],
        ['https://example.org/a/brain.nii?sig=1', 'brain.nii'],
        ['brain', 'brain'],
        ['https://example.org/a/', 'layer'],
        ['', 'layer'],
    ])('names %j as %j', (src, name) => {
        expect(extractLayerName(src)).toBe(name);
    });
});

describe('generateNiftiNeuroglancerUrl', () => {
    it('builds a 4D bold view of a .nii file by default', () => {
        const viewerUrl = generateNiftiNeuroglancerUrl('https://example.org/sub/bold.nii');

        expect(viewerUrl.startsWith('https://neuroglancer-demo.appspot.com/#!')).toBe(true);
        expect(stateOf(viewerUrl)).toEqual({
            layout: '4panel',
            dimensions: { x: [1e-3, 'm'], y: [1e-3, 'm'], z: [1e-3, 'm'], t: [1, 's'] },
            crossSectionScale: 1,
            projectionScale: 512,
            layers: [
                {
                    type: 'image',
                    source: 'https://example.org/sub/bold.nii|nifti:',
                    name: 'bold.nii',
                    tab: 'source',
                    shaderControls: { normalized: { range: [0, 2000], window: [-400, 2000] } },
                },
            ],
            selectedLayer: { visible: true, layer: 'bold.nii' },
            position: [0, 0, 0, 0],
        });
    });

    it('adds the gzip step for .nii.gz and applies the options', () => {
        const viewerUrl = generateNiftiNeuroglancerUrl('https://example.org/t1.nii.gz', {
            preset: 't1',
            layout: 'xy',
            host: 'https://ng.test',
            position: [1, 2, 3, 0],
            crossSectionScale: 2,
            projectionScale: 64,
        });
        const state = stateOf(viewerUrl);

        expect(viewerUrl.startsWith('https://ng.test/#!')).toBe(true);
        expect(state).toMatchObject({
            layout: 'xy',
            crossSectionScale: 2,
            projectionScale: 64,
            position: [1, 2, 3, 0],
        });
        expect(state.layers[0]).toMatchObject({
            source: 'https://example.org/t1.nii.gz|gzip:|nifti:',
            name: 't1.nii.gz',
            shaderControls: { normalized: { range: [0, 1500], window: [0, 1500] } },
        });
    });

    it.each([
        ['t2', [0, 3000], [0, 3000]],
        ['dwi', [0, 4000], [0, 4000]],
        ['psoct', [0, 255], [0, 255]],
        ['tractTracing', [111, 416], [111, 416]],
    ] as const)('uses the %s preset contrast', (preset, range, window) => {
        const state = stateOf(generateNiftiNeuroglancerUrl('https://example.org/a.nii', { preset }));

        expect(state.layers[0].shaderControls.normalized).toEqual({ range, window });
    });

    it('lets Neuroglancer detect an extensionless file and centre it', () => {
        const state = stateOf(
            generateNiftiNeuroglancerUrl('https://dandiarchive.s3.amazonaws.com/blobs/abc/def', {
                position: [9, 9, 9, 9],
                projectionScale: 64,
            })
        );

        expect(state).toEqual({
            layout: '4panel',
            dimensions: { x: [1e-3, 'm'], y: [1e-3, 'm'], z: [1e-3, 'm'] },
            crossSectionScale: 1,
            projectionScale: 256,
            layers: [
                {
                    type: 'image',
                    source: 'https://dandiarchive.s3.amazonaws.com/blobs/abc/def',
                    name: 'def',
                    tab: 'source',
                },
            ],
            selectedLayer: { visible: true, layer: 'def' },
        });
    });

    it.each(['https://example.org/a.nii|nifti:', 'https://example.org/a.nii.gz|gzip:|nifti:'])(
        'keeps a source that already has its suffix: %s',
        (src) => {
            expect(stateOf(generateNiftiNeuroglancerUrl(src)).layers[0].source).toBe(src);
        }
    );
});

describe('generateZarrNeuroglancerUrl', () => {
    it('views tract-tracing position data in micrometres along XZ', () => {
        const state = stateOf(generateZarrNeuroglancerUrl('https://example.org/data.zarr/Pos0'));

        expect(state).toEqual({
            layout: 'xz',
            dimensions: { x: [1e-6, 'm'], y: [1e-6, 'm'], z: [1e-6, 'm'] },
            position: [16885, -45040, -8497, 0],
            crossSectionScale: 4,
            projectionScale: 4096,
            layers: [
                {
                    type: 'image',
                    source: 'https://example.org/data.zarr/Pos0/|zarr2:',
                    name: 'Pos0',
                    tab: 'source',
                    shaderControls: { normalized: { range: [111, 416], window: [111, 416] } },
                },
            ],
            selectedLayer: { visible: true, layer: 'Pos0' },
        });
    });

    it('views a PS-OCT slice in 2D', () => {
        const state = stateOf(generateZarrNeuroglancerUrl('https://example.org/data.zarr/Slice_152/'));

        expect(state).toMatchObject({
            layout: 'xy',
            dimensions: { x: [1, ''], y: [1, ''] },
            position: [2225, 2528],
            crossSectionScale: 1,
            projectionScale: 1024,
        });
        expect(state.layers[0]).toMatchObject({
            source: 'https://example.org/data.zarr/Slice_152/|zarr2:',
            name: 'Slice_152',
            shaderControls: { normalized: { range: [0, 255], window: [0, 255] } },
        });
    });

    it('uses moderate defaults for other Zarr stores', () => {
        const viewerUrl = generateZarrNeuroglancerUrl('https://example.org/image.zarr|zarr2:');
        const state = stateOf(viewerUrl);

        expect(viewerUrl.startsWith('https://neuroglancer-demo.appspot.com/#!')).toBe(true);
        expect(state).toMatchObject({
            layout: 'xy',
            dimensions: { x: [1, ''], y: [1, ''] },
            position: [500, 500],
            crossSectionScale: 1,
            projectionScale: 1024,
        });
        expect(state.layers[0]).toMatchObject({
            source: 'https://example.org/image.zarr|zarr2:',
            name: 'image.zarr',
            shaderControls: { normalized: { range: [0, 1000], window: [0, 1000] } },
        });
        expect(state.selectedLayer.layer).toBe('image.zarr');
    });

    it('treats position data as tract tracing even inside a slice folder', () => {
        expect(stateOf(generateZarrNeuroglancerUrl('https://example.org/Slice_1/Pos2')).layout).toBe('xz');
    });

    it('lets options override the data-type defaults', () => {
        const viewerUrl = generateZarrNeuroglancerUrl('https://example.org/data.zarr/pos3', {
            layout: '4panel',
            host: 'https://ng.test',
            position: [1, 2, 3],
            crossSectionScale: 8,
            projectionScale: 16,
        });

        expect(viewerUrl.startsWith('https://ng.test/#!')).toBe(true);
        expect(stateOf(viewerUrl)).toMatchObject({
            layout: '4panel',
            position: [1, 2, 3],
            crossSectionScale: 8,
            projectionScale: 16,
            dimensions: { x: [1e-6, 'm'], y: [1e-6, 'm'], z: [1e-6, 'm'] },
        });
    });

    it('falls back to a generic layer name', () => {
        expect(stateOf(generateZarrNeuroglancerUrl('/')).layers[0].name).toBe('zarr');
    });
});

describe('isNiftiFile', () => {
    it.each([
        ['brain.nii', true],
        ['BRAIN.NII.GZ', true],
        ['brain.nii.gz.json', false],
        ['brain.zarr', false],
    ])('%s → %s', (filename, expected) => {
        expect(isNiftiFile(filename)).toBe(expected);
    });
});

describe('isZarrFile', () => {
    it.each([
        ['image.ZARR', true],
        ['image.zarr/0/.zarray', true],
        ['Slice_12', true],
        ['slice_12', true],
        ['Slice_12_old', false],
        ['scan_Pos4', true],
        ['Pos4_extra', false],
        ['zarr.json', false],
    ])('%s → %s', (filename, expected) => {
        expect(isZarrFile(filename)).toBe(expected);
    });
});

describe('generateNeuroglancerUrl', () => {
    it('builds a NIfTI view for NIfTI files', () => {
        const viewerUrl = generateNeuroglancerUrl('https://example.org/blob', 'brain.nii.gz', { preset: 't2' });

        expect(viewerUrl).toBe(generateNiftiNeuroglancerUrl('https://example.org/blob', { preset: 't2' }));
    });

    it('builds a Zarr view for Zarr files', () => {
        const viewerUrl = generateNeuroglancerUrl('https://example.org/a.zarr', 'a.zarr', { layout: 'yz' });

        expect(viewerUrl).toBe(generateZarrNeuroglancerUrl('https://example.org/a.zarr', { layout: 'yz' }));
        expect(stateOf(viewerUrl!).layout).toBe('yz');
    });

    it('returns null for other files', () => {
        expect(generateNeuroglancerUrl('https://example.org/a.tif', 'a.tif')).toBeNull();
    });
});
