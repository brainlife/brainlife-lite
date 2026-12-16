import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    getDefaultOmeZarrDisplaySettings,
    inspectOmeZarrDisplayMetadata,
    type OmeZarrDisplayMetadata,
} from './omeZarrMetadata.utils';
import { generateOmeZarrNeuroglancerUrl } from './omeZarrNeuroglancer.utils';

afterEach(() => {
    vi.restoreAllMocks();
});

const stateOf = (viewerUrl: string) => JSON.parse(decodeURIComponent(viewerUrl.split('#!')[1]));

const channelMetadata = (overrides: Partial<OmeZarrDisplayMetadata> = {}): OmeZarrDisplayMetadata => ({
    axes: ['c', 'y', 'x'],
    shape: [4, 20, 30],
    position: [10, 15],
    primaryArrayPath: '0',
    multiscaleValid: true,
    invalidScaleLevels: [],
    spatialDimensions: 2,
    channelAxis: 'c',
    channelOrigin: 0,
    channelCount: 4,
    recommendedLayout: 'xy',
    hasPublisherDisplaySettings: false,
    rgbLike: false,
    channels: [
        { index: 0, label: 'A', color: '#ff0000', active: true, window: { start: 1, end: 9 } },
        { index: 1, label: 'B', color: '#00ff00', active: false },
        { index: 2, label: 'C', color: '#0000ff', active: true },
        { index: 3, label: 'D', color: '#ffff00', active: false },
    ],
    ...overrides,
});

describe('generateOmeZarrNeuroglancerUrl', () => {
    it('lets Neuroglancer auto-detect Zarr v3 and OME metadata', () => {
        const viewerUrl = generateOmeZarrNeuroglancerUrl('https://example.org/image.ome.zarr');
        const state = JSON.parse(decodeURIComponent(viewerUrl.split('#!')[1]));

        expect(state.layout).toBe('xy');
        expect(state.layers[0]).toMatchObject({
            type: 'auto',
            source: 'https://example.org/image.ome.zarr/',
            name: 'image.ome.zarr',
        });
        expect(state.layers[0].source).not.toContain('zarr2:');
    });

    it('creates channel layers and uses publisher display metadata when present', () => {
        const metadata = {
            axes: ['c', 'z', 'y', 'x'],
            shape: [2, 10, 20, 30],
            position: [15, 10, 5],
            primaryArrayPath: '0',
            multiscaleValid: true,
            invalidScaleLevels: [],
            spatialDimensions: 3,
            channelAxis: 'c',
            channelOrigin: 0,
            channelCount: 2,
            recommendedLayout: '4panel' as const,
            hasPublisherDisplaySettings: true,
            rgbLike: false,
            channels: [
                {
                    index: 0,
                    label: 'DAPI',
                    color: '#0000ff',
                    active: true,
                    window: { min: 0, max: 1000, start: 25, end: 500 },
                },
                { index: 1, label: 'GFP', color: '#00ff00', active: false },
            ],
        };
        const display = getDefaultOmeZarrDisplaySettings(metadata);
        const viewerUrl = generateOmeZarrNeuroglancerUrl('https://example.org/image.ome.zarr', {
            metadata,
            display,
        });
        const state = JSON.parse(decodeURIComponent(viewerUrl.split('#!')[1]));

        expect(display).toEqual({ mode: 'composite', channelIndex: 0, useRecommendedContrast: true });
        expect(state.layout).toBe('4panel');
        expect(state.layers).toHaveLength(1);
        expect(state.layers[0]).toMatchObject({
            type: 'image',
            localDimensions: { "c'": [1, ''] },
            localPosition: [0],
            shaderControls: {
                contrast: { range: [0, 1000], window: [25, 500] },
                color: '#0000ff',
            },
        });
    });

    it('falls back to the primary array when pyramid scale metadata is inconsistent', async () => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response(
                JSON.stringify({
                    attributes: {
                        ome: {
                            multiscales: [
                                {
                                    axes: [
                                        { name: 'c', type: 'channel' },
                                        { name: 'y', type: 'space' },
                                        { name: 'x', type: 'space' },
                                    ],
                                    datasets: [
                                        {
                                            path: 'scale0/image',
                                            coordinateTransformations: [{ type: 'scale', scale: [1, 1, 1] }],
                                        },
                                        {
                                            path: 'scale1/image',
                                            coordinateTransformations: [{ type: 'scale', scale: [1, 16, 16] }],
                                        },
                                    ],
                                },
                            ],
                        },
                    },
                    consolidated_metadata: {
                        metadata: {
                            'scale0/image': { shape: [3, 800, 1000] },
                            'scale1/image': { shape: [3, 100, 125] },
                        },
                    },
                }),
                { status: 200 }
            )
        );
        const metadata = await inspectOmeZarrDisplayMetadata('https://example.org/image.ome.zarr', { sample: false });
        expect(metadata).toMatchObject({ multiscaleValid: false, invalidScaleLevels: ['scale1/image'] });

        const display = getDefaultOmeZarrDisplaySettings(metadata!);
        const viewerUrl = generateOmeZarrNeuroglancerUrl('https://example.org/image.ome.zarr', {
            metadata: metadata!,
            display,
        });
        const state = JSON.parse(decodeURIComponent(viewerUrl.split('#!')[1]));
        expect(display.mode).toBe('composite');
        expect(state.layers[0].source).toMatchObject({
            url: 'https://example.org/image.ome.zarr/scale0/image/',
            transform: { outputDimensions: { "c'": [1, ''], y: [1, ''], x: [1, ''] } },
        });
        expect(state.layers[0].localPosition).toEqual([0]);
    });

    it('accepts ordinary integer rounding in a 3D multiscale pyramid', async () => {
        const levels = [
            { path: '0', shape: [191, 8200, 12700], scale: [5, 5, 5] },
            { path: '1', shape: [95, 4100, 6350], scale: [10, 10, 10] },
            { path: '2', shape: [47, 2050, 3175], scale: [20, 20, 20] },
            { path: '3', shape: [23, 1025, 1587], scale: [40, 40, 40] },
            { path: '4', shape: [11, 512, 793], scale: [80, 80, 80] },
            { path: '5', shape: [5, 256, 396], scale: [160, 160, 160] },
            { path: '6', shape: [2, 128, 198], scale: [320, 320, 320] },
        ];
        vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
            const url = String(input);
            if (url.endsWith('/zarr.json') && !levels.some((level) => url.endsWith(`/${level.path}/zarr.json`))) {
                return new Response(
                    JSON.stringify({
                        zarr_format: 3,
                        node_type: 'group',
                        attributes: {
                            multiscales: [
                                {
                                    version: '0.4',
                                    axes: [
                                        { name: 'z', type: 'space' },
                                        { name: 'y', type: 'space' },
                                        { name: 'x', type: 'space' },
                                    ],
                                    datasets: levels.map((level) => ({
                                        path: level.path,
                                        coordinateTransformations: [{ type: 'scale', scale: level.scale }],
                                    })),
                                },
                            ],
                        },
                    }),
                    { status: 200 }
                );
            }
            const level = levels.find((candidate) => url.endsWith(`/${candidate.path}/zarr.json`));
            return level
                ? new Response(JSON.stringify({ shape: level.shape, data_type: 'float32' }), { status: 200 })
                : new Response('', { status: 404 });
        });

        const metadata = await inspectOmeZarrDisplayMetadata('https://example.org/volume.ome.zarr', {
            sample: false,
        });
        expect(metadata).toMatchObject({
            axes: ['z', 'y', 'x'],
            shape: [191, 8200, 12700],
            position: [95.5, 4100, 6350],
            multiscaleValid: true,
            invalidScaleLevels: [],
            spatialDimensions: 3,
            recommendedLayout: '4panel',
        });

        const viewerUrl = generateOmeZarrNeuroglancerUrl('https://example.org/volume.ome.zarr', {
            metadata: metadata!,
            display: getDefaultOmeZarrDisplaySettings(metadata!),
        });
        const state = JSON.parse(decodeURIComponent(viewerUrl.split('#!')[1]));
        expect(state.layers[0].source).toBe('https://example.org/volume.ome.zarr/');
    });

    it('applies a sampled contrast window to scalar volumes', () => {
        const metadata = {
            axes: ['z', 'y', 'x'],
            shape: [20, 200, 300],
            position: [150, 100, 10],
            primaryArrayPath: '0',
            multiscaleValid: true,
            invalidScaleLevels: [],
            spatialDimensions: 3,
            channelOrigin: 0,
            channelCount: 1,
            channels: [
                {
                    index: 0,
                    label: 'Channel 1',
                    color: '#ff0000',
                    active: true,
                    window: { start: 36, end: 59 },
                },
            ],
            recommendedLayout: '4panel' as const,
            hasPublisherDisplaySettings: false,
            rgbLike: false,
        };
        const display = getDefaultOmeZarrDisplaySettings(metadata);
        const viewerUrl = generateOmeZarrNeuroglancerUrl('https://example.org/volume.ome.zarr', {
            metadata,
            display,
        });
        const state = JSON.parse(decodeURIComponent(viewerUrl.split('#!')[1]));

        expect(display).toEqual({ mode: 'single', channelIndex: 0, useRecommendedContrast: true });
        expect(state.layers[0]).toMatchObject({
            type: 'image',
            source: 'https://example.org/volume.ome.zarr/',
            shaderControls: {
                contrast: { range: [36, 59], window: [36, 59] },
                color: '#ffffff',
            },
        });
    });

    it('uses the public Neuroglancer host by default', () => {
        expect(
            generateOmeZarrNeuroglancerUrl('https://example.org/a.zarr').startsWith(
                'https://neuroglancer-demo.appspot.com/#!'
            )
        ).toBe(true);
    });

    it('uses the host option and adds no position without metadata', () => {
        const viewerUrl = generateOmeZarrNeuroglancerUrl('https://example.org/a.zarr/', { host: 'https://ng.test' });
        const state = stateOf(viewerUrl);

        expect(viewerUrl.startsWith('https://ng.test/#!')).toBe(true);
        expect(state).toEqual({
            layout: 'xy',
            layers: [{ type: 'auto', source: 'https://example.org/a.zarr/', name: 'a.zarr' }],
            selectedLayer: { visible: true, layer: 'a.zarr' },
        });
    });

    it('prefers an explicit layout over the recommended one', () => {
        const state = stateOf(
            generateOmeZarrNeuroglancerUrl('https://example.org/a.zarr', {
                layout: 'xz',
                metadata: channelMetadata({ recommendedLayout: '4panel' }),
            })
        );

        expect(state.layout).toBe('xz');
        expect(state.position).toEqual([10, 15]);
    });

    it('shows the chosen channel in white without contrast in single mode', () => {
        const state = stateOf(
            generateOmeZarrNeuroglancerUrl('https://example.org/a.zarr', {
                metadata: channelMetadata({ channelOrigin: 5 }),
                display: { mode: 'single', channelIndex: 2, useRecommendedContrast: true },
            })
        );

        expect(state.layers).toHaveLength(1);
        expect(state.layers[0]).toMatchObject({
            source: 'https://example.org/a.zarr/',
            localPosition: [7],
            blend: 'default',
            opacity: 1,
            name: 'a.zarr',
            shaderControls: { color: '#ffffff' },
        });
        expect(state.layers[0].shaderControls.contrast).toBeUndefined();
        expect(state.selectedLayer.layer).toBe('a.zarr');
    });

    it('falls back to the first channel when the chosen one is missing', () => {
        const state = stateOf(
            generateOmeZarrNeuroglancerUrl('https://example.org/a.zarr', {
                metadata: channelMetadata(),
                display: { mode: 'single', channelIndex: 9, useRecommendedContrast: false },
            })
        );

        expect(state.layers[0].localPosition).toEqual([0]);
    });

    it('blends the first three channels when the publisher set no display settings', () => {
        const state = stateOf(
            generateOmeZarrNeuroglancerUrl('https://example.org/a.zarr', {
                metadata: channelMetadata(),
                display: { mode: 'composite', channelIndex: 0, useRecommendedContrast: true },
            })
        );

        expect(state.layers.map((layer: { name: string }) => layer.name)).toEqual([
            'a.zarr - A',
            'a.zarr - B',
            'a.zarr - C',
        ]);
        expect(state.layers.map((layer: { blend: string }) => layer.blend)).toEqual([
            'additive',
            'additive',
            'additive',
        ]);
        expect(state.layers[0].shaderControls).toEqual({
            contrast: { range: [1, 9], window: [1, 9] },
            color: '#ff0000',
        });
        expect(state.selectedLayer.layer).toBe('a.zarr - A');
    });

    it('blends only the active channels when the publisher set display settings', () => {
        const state = stateOf(
            generateOmeZarrNeuroglancerUrl('https://example.org/a.zarr', {
                metadata: channelMetadata({ hasPublisherDisplaySettings: true }),
                display: { mode: 'composite', channelIndex: 0, useRecommendedContrast: false },
            })
        );

        expect(state.layers.map((layer: { localPosition: number[] }) => layer.localPosition)).toEqual([[0], [2]]);
        expect(state.layers[0].shaderControls).toEqual({ color: '#ff0000' });
    });

    it('keeps the store root when the pyramid is invalid but there is no primary array', () => {
        const state = stateOf(
            generateOmeZarrNeuroglancerUrl('https://example.org/a.zarr', {
                metadata: channelMetadata({ multiscaleValid: false, primaryArrayPath: '', channelOrigin: 3 }),
                display: { mode: 'single', channelIndex: 1, useRecommendedContrast: false },
            })
        );

        expect(state.layers[0].source).toBe('https://example.org/a.zarr/');
        expect(state.layers[0].localPosition).toEqual([4]);
    });

    it('trims slashes around the primary array path in the fallback source', () => {
        const state = stateOf(
            generateOmeZarrNeuroglancerUrl('https://example.org/a.zarr', {
                metadata: channelMetadata({ multiscaleValid: false, primaryArrayPath: '/scale0/' }),
                display: { mode: 'single', channelIndex: 0, useRecommendedContrast: false },
            })
        );

        expect(state.layers[0].source.url).toBe('https://example.org/a.zarr/scale0/');
    });

    it('auto-detects a scalar volume when recommended contrast is off', () => {
        const metadata = channelMetadata({ channelAxis: undefined, channelCount: 1 });
        const state = stateOf(
            generateOmeZarrNeuroglancerUrl('https://example.org/a.zarr', {
                metadata,
                display: { mode: 'single', channelIndex: 0, useRecommendedContrast: false },
            })
        );

        expect(state.layers).toEqual([{ type: 'auto', source: 'https://example.org/a.zarr/', name: 'a.zarr' }]);
    });

    it('uses the publisher min and max as the scalar contrast range', () => {
        const metadata = channelMetadata({
            channelAxis: undefined,
            channelCount: 1,
            channels: [
                {
                    index: 0,
                    label: 'A',
                    color: '#ff0000',
                    active: true,
                    window: { min: 0, max: 100, start: 5, end: 50 },
                },
            ],
        });
        const state = stateOf(
            generateOmeZarrNeuroglancerUrl('https://example.org/a.zarr', {
                metadata,
                display: { mode: 'single', channelIndex: 0, useRecommendedContrast: true },
            })
        );

        expect(state.layers[0].shaderControls.contrast).toEqual({ range: [0, 100], window: [5, 50] });
    });
});
