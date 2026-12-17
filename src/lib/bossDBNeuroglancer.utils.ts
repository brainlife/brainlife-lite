export type BossDBLayerType = 'image' | 'segmentation';

export interface BossDBNeuroglancerLayer {
    cloudpath: string;
    name: string;
    type: BossDBLayerType;
}

export function generateBossDBOverlayNeuroglancerUrl(
    layers: BossDBNeuroglancerLayer[],
    host = 'https://neuroglancer-demo.appspot.com'
): string {
    if (!layers.length) throw new Error('At least one BossDB channel is required');

    const neuroglancerLayers = layers.map((layer) => {
        const normalizedCloudpath = layer.cloudpath.replace(/\/+$/, '');
        if (!/^s3:\/\/[^/]+\/.+/.test(normalizedCloudpath)) {
            throw new Error('This BossDB channel has no valid public S3 CloudVolume path');
        }

        return {
            type: layer.type,
            source: `precomputed://${normalizedCloudpath}`,
            name: layer.name || 'BossDB channel',
            tab: 'source',
            ...(layer.type === 'segmentation'
                ? {
                      selectedAlpha: 0.7,
                      notSelectedAlpha: 0.35,
                  }
                : {}),
        };
    });

    const state = {
        layout: '4panel',
        layers: neuroglancerLayers,
        selectedLayer: { visible: true, layer: neuroglancerLayers.at(-1)?.name },
    };

    return `${host}/#!${encodeURIComponent(JSON.stringify(state))}`;
}

/**
 * Build a Neuroglancer state for a public BossDB CloudVolume channel.
 * BossDB's S3 channel roots are Neuroglancer precomputed stores, so the
 * browser can stream their multiscale chunks without staging them locally.
 */
export function generateBossDBNeuroglancerUrl(
    cloudpath: string,
    channelName: string,
    layerType: BossDBLayerType,
    host = 'https://neuroglancer-demo.appspot.com'
): string {
    return generateBossDBOverlayNeuroglancerUrl([{ cloudpath, name: channelName, type: layerType }], host);
}
