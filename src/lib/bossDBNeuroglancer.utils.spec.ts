import { describe, expect, it } from 'vitest';
import { generateBossDBNeuroglancerUrl, generateBossDBOverlayNeuroglancerUrl } from './bossDBNeuroglancer.utils';

const stateOf = (viewerUrl: string) => JSON.parse(decodeURIComponent(viewerUrl.split('#!')[1]));

describe('BossDB Neuroglancer helpers', () => {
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

    it('uses the public Neuroglancer host and a four-panel layout by default', () => {
        const viewerUrl = generateBossDBNeuroglancerUrl('s3://bossdb-open-data/a/b/em', 'em', 'image');

        expect(viewerUrl.startsWith('https://neuroglancer-demo.appspot.com/#!')).toBe(true);
        expect(stateOf(viewerUrl)).toEqual({
            layout: '4panel',
            layers: [
                { type: 'image', source: 'precomputed://s3://bossdb-open-data/a/b/em', name: 'em', tab: 'source' },
            ],
            selectedLayer: { visible: true, layer: 'em' },
        });
    });

    it('passes a custom host through', () => {
        const viewerUrl = generateBossDBNeuroglancerUrl('s3://bucket/a/em', 'em', 'image', 'https://ng.example.org');

        expect(viewerUrl.startsWith('https://ng.example.org/#!')).toBe(true);
    });

    it('trims every trailing slash from the CloudVolume path', () => {
        const state = stateOf(generateBossDBNeuroglancerUrl('s3://bucket/a/em///', 'em', 'image'));

        expect(state.layers[0].source).toBe('precomputed://s3://bucket/a/em');
    });

    it('names an unnamed channel and selects the last layer', () => {
        const state = stateOf(
            generateBossDBOverlayNeuroglancerUrl([
                { cloudpath: 's3://bucket/a/em', name: '', type: 'image' },
                { cloudpath: 's3://bucket/a/seg', name: 'seg', type: 'segmentation' },
            ])
        );

        expect(state.layers[0].name).toBe('BossDB channel');
        expect(state.selectedLayer).toEqual({ visible: true, layer: 'seg' });
    });

    it('needs at least one channel', () => {
        expect(() => generateBossDBOverlayNeuroglancerUrl([])).toThrow('At least one BossDB channel is required');
    });

    it.each(['https://bucket/a/em', 's3://bucket', 's3://bucket/', 's3:///a/em', ''])(
        'refuses a channel without a valid public S3 path: %s',
        (cloudpath) => {
            expect(() => generateBossDBNeuroglancerUrl(cloudpath, 'em', 'image')).toThrow(
                'This BossDB channel has no valid public S3 CloudVolume path'
            );
        }
    );
});
