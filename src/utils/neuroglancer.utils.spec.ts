import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    buildPublicS3StoreUrl,
    generateBossDBNeuroglancerUrl,
    generateBossDBOverlayNeuroglancerUrl,
    generateOmeZarrNeuroglancerUrl,
    getDefaultOmeZarrDisplaySettings,
    inspectOmeZarrDisplayMetadata,
} from './neuroglancer.utils';

afterEach(() => {
    vi.restoreAllMocks();
});

describe('OME-Zarr Neuroglancer helpers', () => {
    it('builds a streaming BossDB image source from its public CloudVolume path', () => {
        const viewerUrl = generateBossDBNeuroglancerUrl(
            's3://bossdb-open-data/collection/experiment/em/',
            'em',
            'image'
        );
        const state = JSON.parse(decodeURIComponent(viewerUrl.split('#!')[1]));

        expect(state.layers[0]).toMatchObject({
            type: 'image',
            source: 'precomputed://s3://bossdb-open-data/collection/experiment/em',
            name: 'em',
        });
    });

    it('uses a segmentation layer for BossDB annotation channels', () => {
        const viewerUrl = generateBossDBNeuroglancerUrl(
            's3://bossdb-open-data/collection/experiment/seg',
            'seg',
            'segmentation'
        );
        const state = JSON.parse(decodeURIComponent(viewerUrl.split('#!')[1]));

        expect(state.layers[0].type).toBe('segmentation');
    });

    it('combines compatible BossDB image and annotation channels in one viewer state', () => {
        const viewerUrl = generateBossDBOverlayNeuroglancerUrl([
            { cloudpath: 's3://bossdb-open-data/example/scan/em', name: 'em', type: 'image' },
            { cloudpath: 's3://bossdb-open-data/example/scan/seg', name: 'seg', type: 'segmentation' },
        ]);
        const state = JSON.parse(decodeURIComponent(viewerUrl.split('#!')[1]));

        expect(state.layers).toHaveLength(2);
        expect(state.layers[0]).toMatchObject({ type: 'image', name: 'em' });
        expect(state.layers[1]).toMatchObject({
            type: 'segmentation',
            name: 'seg',
            selectedAlpha: 0.7,
            notSelectedAlpha: 0.35,
        });
    });

    it('builds an encoded S3 store-root URL without enumerating objects', () => {
        expect(buildPublicS3StoreUrl('public-bucket', 'project/sub 01/image.ome.zarr/')).toBe(
            'https://public-bucket.s3.amazonaws.com/project/sub%2001/image.ome.zarr/'
        );
    });

    it('uses the regional endpoint for the connects bucket', () => {
        expect(buildPublicS3StoreUrl('apex-connects', 'project/image.ome.zarr')).toBe(
            'https://apex-connects.s3.us-east-2.amazonaws.com/project/image.ome.zarr/'
        );
    });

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

    it('derives axes and conservative channel defaults from root metadata only', async () => {
        const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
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
                                    datasets: [{ path: 'scale0/image' }],
                                },
                            ],
                        },
                    },
                    consolidated_metadata: {
                        metadata: { 'scale0/image': { shape: [4, 8500, 11000], data_type: 'float32' } },
                    },
                }),
                { status: 200 }
            )
        );

        const metadata = await inspectOmeZarrDisplayMetadata('https://example.org/image.ome.zarr', { sample: false });

        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(fetchMock).toHaveBeenCalledWith('https://example.org/image.ome.zarr/zarr.json', { mode: 'cors' });
        expect(metadata).toMatchObject({
            axes: ['c', 'y', 'x'],
            shape: [4, 8500, 11000],
            position: [4250, 5500],
            primaryArrayPath: 'scale0/image',
            multiscaleValid: true,
            invalidScaleLevels: [],
            spatialDimensions: 2,
            channelAxis: 'c',
            channelOrigin: 0,
            channelCount: 4,
            recommendedLayout: 'xy',
            hasPublisherDisplaySettings: false,
        });
        expect(metadata?.channels.map((channel) => channel.active)).toEqual([true, false, false, false]);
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
});
