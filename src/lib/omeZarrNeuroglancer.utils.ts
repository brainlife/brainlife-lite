import { extractLayerName, type NeuroglancerOptions } from './neuroglancer.utils';
import type { OmeZarrDisplayMetadata, OmeZarrDisplaySettings } from './omeZarrMetadata.utils';

export interface OmeZarrNeuroglancerOptions extends NeuroglancerOptions {
    metadata?: OmeZarrDisplayMetadata;
    display?: OmeZarrDisplaySettings;
}

const OME_IMAGE_SHADER = `#uicontrol invlerp contrast
#uicontrol vec3 color color
void main() {
  float contrast_value = contrast();
  if (VOLUME_RENDERING) {
    emitRGBA(vec4(color * contrast_value, contrast_value));
  } else {
    emitRGB(color * contrast_value);
  }
}
`;

/**
 * Generate a Neuroglancer URL for a Zarr v3 / OME-Zarr store.
 *
 * Modern Neuroglancer detects Zarr v2/v3 and OME-NGFF metadata from the
 * store root. Do not force the legacy `zarr2:` driver or guess dimensions:
 * those values belong to zarr.json and the OME multiscales metadata.
 */
export function generateOmeZarrNeuroglancerUrl(src: string, options: OmeZarrNeuroglancerOptions = {}): string {
    // OME-Zarr stores may be 2D, 3D, or have non-spatial axes such as channels.
    // A single XY panel is a safe initial view; Neuroglancer's four-panel layout
    // can otherwise render a channel axis as if it were a spatial dimension.
    const { host = 'https://neuroglancer-demo.appspot.com', metadata, display } = options;
    const layout = options.layout ?? metadata?.recommendedLayout ?? 'xy';
    const source = src.endsWith('/') ? src : `${src}/`;
    const dataSource =
        metadata && !metadata.multiscaleValid && metadata.primaryArrayPath
            ? `${source}${metadata.primaryArrayPath.replace(/^\/+|\/+$/g, '')}/`
            : source;
    const usePrimaryArrayFallback = dataSource !== source;
    const layerSource =
        usePrimaryArrayFallback && metadata
            ? {
                  url: dataSource,
                  transform: {
                      // Direct Zarr arrays do not carry OME axis types. Rename
                      // the channel dimension to a Neuroglancer local dimension
                      // so each composite layer can select it independently.
                      outputDimensions: Object.fromEntries(
                          metadata.axes.map((axis) => [axis === metadata.channelAxis ? `${axis}'` : axis, [1, '']])
                      ),
                  },
              }
            : dataSource;
    const name = extractLayerName(source.replace(/\/$/, '')) || 'OME-Zarr';
    const selectedChannels = metadata
        ? display?.mode === 'composite'
            ? metadata.channels.filter((channel) =>
                  metadata.hasPublisherDisplaySettings
                      ? channel.active
                      : channel.index < Math.min(3, metadata.channelCount)
              )
            : [
                  metadata.channels.find((channel) => channel.index === (display?.channelIndex ?? 0)) ||
                      metadata.channels[0],
              ]
        : [];
    const scalarContrast =
        !metadata?.channelAxis && display?.useRecommendedContrast ? metadata?.channels[0]?.window : undefined;
    const layers =
        metadata?.channelAxis && selectedChannels.length
            ? selectedChannels.map((channel) => {
                  const contrast = display?.useRecommendedContrast ? channel.window : undefined;
                  return {
                      type: 'image',
                      source: layerSource,
                      localDimensions: { [`${metadata.channelAxis}'`]: [1, ''] },
                      localPosition: [channel.index + (usePrimaryArrayFallback ? 0 : metadata.channelOrigin)],
                      opacity: 1,
                      blend: selectedChannels.length > 1 ? 'additive' : 'default',
                      shader: OME_IMAGE_SHADER,
                      shaderControls: {
                          ...(contrast
                              ? {
                                    contrast: {
                                        range: [contrast.min ?? contrast.start, contrast.max ?? contrast.end],
                                        window: [contrast.start, contrast.end],
                                    },
                                }
                              : {}),
                          color: display?.mode === 'single' ? '#ffffff' : channel.color,
                      },
                      name: selectedChannels.length > 1 ? `${name} - ${channel.label}` : name,
                  };
              })
            : scalarContrast
              ? [
                    {
                        type: 'image',
                        source: dataSource,
                        shader: OME_IMAGE_SHADER,
                        shaderControls: {
                            contrast: {
                                range: [
                                    scalarContrast.min ?? scalarContrast.start,
                                    scalarContrast.max ?? scalarContrast.end,
                                ],
                                window: [scalarContrast.start, scalarContrast.end],
                            },
                            color: '#ffffff',
                        },
                        name,
                    },
                ]
              : [{ type: 'auto', source: dataSource, name }];
    const state = {
        layout,
        ...(metadata?.position.length ? { position: metadata.position } : {}),
        layers,
        selectedLayer: { visible: true, layer: layers[0].name },
    };

    return `${host}/#!${encodeURIComponent(JSON.stringify(state))}`;
}
