import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    getDefaultOmeZarrDisplaySettings,
    inspectOmeZarrDisplayMetadata,
    type OmeZarrDisplayMetadata,
} from './omeZarrMetadata.utils';

const sampling = vi.hoisted(() => ({ channels: vi.fn(), scalar: vi.fn() }));
vi.mock('./omeZarrSampling.utils', () => ({
    sampleOmeZarrChannels: sampling.channels,
    sampleOmeZarrScalar: sampling.scalar,
}));

beforeEach(() => {
    sampling.channels.mockReset().mockImplementation(async () => new Map());
    sampling.scalar.mockReset().mockResolvedValue(undefined);
});

afterEach(() => {
    vi.restoreAllMocks();
});

// Serve JSON documents by URL suffix; anything else is a 404.
const serveDocuments = (documents: Record<string, unknown>) =>
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
        const url = String(input);
        const match = Object.keys(documents).find((suffix) => url === `https://example.org/s.zarr/${suffix}`);
        return match
            ? new Response(JSON.stringify(documents[match]), { status: 200 })
            : new Response('', { status: 404 });
    });

const channelGroup = (attributes: Record<string, unknown>, shape = [3, 20, 30]) => ({
    'zarr.json': {
        attributes: {
            ome: {
                multiscales: [
                    {
                        axes: [
                            { name: 'c', type: 'channel' },
                            { name: 'y', type: 'space' },
                            { name: 'x', type: 'space' },
                        ],
                        datasets: [{ path: '0' }],
                    },
                ],
                ...attributes,
            },
        },
    },
    '0/zarr.json': { shape },
});

describe('inspectOmeZarrDisplayMetadata', () => {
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

    it('returns null when the store has no multiscales', async () => {
        serveDocuments({ '.zattrs': { other: true } });

        expect(await inspectOmeZarrDisplayMetadata('https://example.org/s.zarr')).toBeNull();
        expect(sampling.channels).not.toHaveBeenCalled();
    });

    it('returns null when the metadata cannot be fetched', async () => {
        vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('CORS'));

        expect(await inspectOmeZarrDisplayMetadata('https://example.org/s.zarr/')).toBeNull();
    });

    it('reads Zarr v2 attributes and array metadata', async () => {
        const fetchMock = serveDocuments({
            '.zattrs': { multiscales: [{ axes: ['z', 'y', 'x'], datasets: [{ path: '/0/' }] }] },
            '0/.zarray': { shape: [10, 20, 30] },
        });

        const metadata = await inspectOmeZarrDisplayMetadata('https://example.org/s.zarr', { sample: false });

        expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
            'https://example.org/s.zarr/zarr.json',
            'https://example.org/s.zarr/.zattrs',
            'https://example.org/s.zarr/0/zarr.json',
            'https://example.org/s.zarr/0/.zarray',
        ]);
        expect(metadata).toEqual({
            axes: ['z', 'y', 'x'],
            shape: [10, 20, 30],
            position: [5, 10, 15],
            primaryArrayPath: '0',
            multiscaleValid: true,
            invalidScaleLevels: [],
            spatialDimensions: 3,
            channelAxis: undefined,
            channelOrigin: 0,
            channelCount: 1,
            channels: [{ index: 0, label: 'Channel 1', color: '#ff0000', active: true }],
            recommendedLayout: '4panel',
            hasPublisherDisplaySettings: false,
            rgbLike: false,
        });
    });

    it('uses publisher channel labels, colors, activity and windows', async () => {
        serveDocuments(
            channelGroup({
                omero: {
                    channels: [
                        { label: 'DAPI', color: '0000FF', active: false, window: { min: 0, max: 9, start: 1, end: 8 } },
                        { label: '', color: 'blue', active: true, window: { start: 2 } },
                        { color: '#00ff00', window: { start: 3, end: 4 } },
                    ],
                },
            })
        );

        const metadata = await inspectOmeZarrDisplayMetadata('https://example.org/s.zarr');

        expect(sampling.channels).not.toHaveBeenCalled();
        expect(metadata?.hasPublisherDisplaySettings).toBe(true);
        expect(metadata?.rgbLike).toBe(false);
        expect(metadata?.channels).toEqual([
            {
                index: 0,
                label: 'DAPI',
                color: '#0000ff',
                active: false,
                window: { min: 0, max: 9, start: 1, end: 8 },
            },
            { index: 1, label: 'Channel 2', color: '#00ff00', active: true },
            { index: 2, label: 'Channel 3', color: '#00ff00', active: false, window: { start: 3, end: 4 } },
        ]);
    });

    it('activates the first three channels of an RGB image', async () => {
        serveDocuments(
            channelGroup(
                { omero: { channels: [{ label: 'Red' }, { label: 'Green' }, { label: 'Blue' }, {}] } },
                [4, 20, 30]
            )
        );

        const metadata = await inspectOmeZarrDisplayMetadata('https://example.org/s.zarr');

        expect(metadata?.rgbLike).toBe(true);
        expect(metadata?.channels.map((channel) => channel.active)).toEqual([true, true, true, false]);
    });

    it('does not treat five labelled channels as RGB', async () => {
        serveDocuments(
            channelGroup({ omero: { channels: [{ label: 'r' }, { label: 'g' }, { label: 'b' }] } }, [5, 20, 30])
        );

        const metadata = await inspectOmeZarrDisplayMetadata('https://example.org/s.zarr');

        expect(metadata?.rgbLike).toBe(false);
        expect(metadata?.channels.map((channel) => channel.active)).toEqual([true, false, false, false, false]);
    });

    it('activates and windows the best sampled channel', async () => {
        sampling.channels.mockResolvedValue(
            new Map([
                [0, { start: 1, end: 2, score: 0.5 }],
                [2, { start: 10, end: 20, score: 3 }],
            ])
        );
        serveDocuments(channelGroup({}));

        const metadata = await inspectOmeZarrDisplayMetadata('https://example.org/s.zarr');

        expect(sampling.channels).toHaveBeenCalledWith('https://example.org/s.zarr/', '0', 0, 3);
        expect(sampling.scalar).not.toHaveBeenCalled();
        expect(metadata?.channels).toEqual([
            { index: 0, label: 'Channel 1', color: '#ff0000', active: false, window: { start: 1, end: 2 } },
            { index: 1, label: 'Channel 2', color: '#00ff00', active: false },
            { index: 2, label: 'Channel 3', color: '#0000ff', active: true, window: { start: 10, end: 20 } },
        ]);
    });

    it('samples the smallest pyramid level of a scalar volume', async () => {
        sampling.scalar.mockResolvedValue({ start: 4, end: 7, score: 1 });
        serveDocuments({
            'zarr.json': {
                attributes: { multiscales: [{ axes: ['y', 'x'], datasets: [{ path: '0' }, { path: '/1/' }] }] },
                consolidated_metadata: { metadata: { '0': { shape: [20, 30] }, '1': { shape: [10, 15] } } },
            },
        });

        const metadata = await inspectOmeZarrDisplayMetadata('https://example.org/s.zarr');

        expect(sampling.channels).not.toHaveBeenCalled();
        expect(sampling.scalar).toHaveBeenCalledWith('https://example.org/s.zarr/', '1');
        expect(metadata?.channels).toEqual([
            { index: 0, label: 'Channel 1', color: '#ff0000', active: true, window: { start: 4, end: 7 } },
        ]);
        expect(metadata?.recommendedLayout).toBe('xy');
    });

    it('skips sampling when asked not to', async () => {
        serveDocuments({
            'zarr.json': { attributes: { multiscales: [{ axes: ['y', 'x'], datasets: [{ path: '0' }] }] } },
            '0/zarr.json': { shape: [20, 30] },
        });

        await inspectOmeZarrDisplayMetadata('https://example.org/s.zarr', { sample: false });

        expect(sampling.scalar).not.toHaveBeenCalled();
    });

    it('reads the channel origin from the first level translation', async () => {
        const group = channelGroup({});
        const multiscale = (group['zarr.json'].attributes.ome.multiscales as Record<string, unknown>[])[0];
        multiscale.datasets = [
            {
                path: '0',
                coordinateTransformations: [
                    { type: 'scale', scale: [1, 1, 1] },
                    { type: 'translation', translation: [2, 0, 0] },
                ],
            },
        ];
        serveDocuments(group);

        const metadata = await inspectOmeZarrDisplayMetadata('https://example.org/s.zarr', { sample: false });

        expect(metadata?.channelOrigin).toBe(2);
    });

    it.each([
        [[300, 20, 30], 256],
        [[0, 20, 30], 1],
        [[2.5, 20, 30], 1],
    ])('clamps a channel axis of shape %j to %i channels', async (shape, channelCount) => {
        serveDocuments(channelGroup({}, shape));

        const metadata = await inspectOmeZarrDisplayMetadata('https://example.org/s.zarr', { sample: false });

        expect(metadata?.channelCount).toBe(channelCount);
        expect(metadata?.channels).toHaveLength(channelCount);
    });

    it('marks a pyramid level invalid when its shape or scale is missing', async () => {
        serveDocuments({
            'zarr.json': {
                attributes: {
                    multiscales: [
                        {
                            axes: ['y', 'x'],
                            datasets: [
                                { path: '0', coordinateTransformations: [{ type: 'scale', scale: [1, 1] }] },
                                { path: '1', coordinateTransformations: [{ type: 'scale', scale: [2, 2] }] },
                                { path: '2' },
                                { path: '3', coordinateTransformations: [{ type: 'scale', scale: [2, 2] }] },
                            ],
                        },
                    ],
                },
                consolidated_metadata: {
                    metadata: { '0': { shape: [20, 30] }, '1': { shape: [10, 15] }, '2': { shape: [5, 8] } },
                },
            },
        });

        const metadata = await inspectOmeZarrDisplayMetadata('https://example.org/s.zarr', { sample: false });

        expect(metadata?.invalidScaleLevels).toEqual(['2', '3']);
        expect(metadata?.multiscaleValid).toBe(false);
    });
});

describe('getDefaultOmeZarrDisplaySettings', () => {
    const metadata = (channels: OmeZarrDisplayMetadata['channels']) =>
        ({ channelCount: channels.length, channels }) as OmeZarrDisplayMetadata;

    it('uses single mode and recommended contrast for one windowed channel', () => {
        expect(
            getDefaultOmeZarrDisplaySettings(
                metadata([{ index: 0, label: 'A', color: '#ff0000', active: true, window: { start: 0, end: 1 } }])
            )
        ).toEqual({ mode: 'single', channelIndex: 0, useRecommendedContrast: true });
    });

    it('starts composite mode on the first active channel', () => {
        expect(
            getDefaultOmeZarrDisplaySettings(
                metadata([
                    { index: 0, label: 'A', color: '#ff0000', active: false },
                    { index: 1, label: 'B', color: '#00ff00', active: true },
                    { index: 2, label: 'C', color: '#0000ff', active: true },
                ])
            )
        ).toEqual({ mode: 'composite', channelIndex: 1, useRecommendedContrast: false });
    });

    it('falls back to channel 0 when none is active', () => {
        expect(
            getDefaultOmeZarrDisplaySettings(metadata([{ index: 3, label: 'A', color: '#ff0000', active: false }]))
                .channelIndex
        ).toBe(0);
    });
});
