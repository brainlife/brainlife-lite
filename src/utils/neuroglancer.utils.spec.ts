import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    buildPublicS3StoreUrl,
    generateOmeZarrNeuroglancerUrl,
    getDefaultOmeZarrDisplaySettings,
    inspectOmeZarrDisplayMetadata,
} from './neuroglancer.utils';

afterEach(() => {
    vi.restoreAllMocks();
});

describe('OME-Zarr Neuroglancer helpers', () => {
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
            position: [5500, 4250],
            spatialDimensions: 2,
            channelAxis: 'c',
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
            spatialDimensions: 3,
            channelAxis: 'c',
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

        expect(display).toEqual({ mode: 'single', channelIndex: 0, useRecommendedContrast: true });
        expect(state.layout).toBe('4panel');
        expect(state.layers).toHaveLength(1);
        expect(state.layers[0]).toMatchObject({
            type: 'image',
            localDimensions: { "c'": [1, ''] },
            localPosition: [1],
            shaderControls: {
                contrast: { range: [0, 1000], window: [25, 500] },
                color: '#ffffff',
            },
        });
    });
});
