// Neuroglancer URL generation utilities
// Based on the Python scripts for generating Neuroglancer viewer URLs

export interface NeuroglancerPresets {
    bold: { range: [number, number]; window: [number, number] };
    t1: { range: [number, number]; window: [number, number] };
    t2: { range: [number, number]; window: [number, number] };
    dwi: { range: [number, number]; window: [number, number] };
    // Zarr data presets
    psoct: { range: [number, number]; window: [number, number] };
    tractTracing: { range: [number, number]; window: [number, number] };
}

export const NEUROGLANCER_PRESETS: NeuroglancerPresets = {
    bold: { range: [0, 2000], window: [-400, 2000] },
    t1: { range: [0, 1500], window: [0, 1500] },
    t2: { range: [0, 3000], window: [0, 3000] },
    dwi: { range: [0, 4000], window: [0, 4000] },
    // PS-OCT data typically has lower intensity values
    psoct: { range: [0, 255], window: [0, 255] },
    // Tract-tracing data - actual measured range
    tractTracing: { range: [111, 416], window: [111, 416] },
};

export type NeuroglancerPreset = keyof NeuroglancerPresets;
export type NeuroglancerLayout = 'xy' | 'yz' | 'xz' | 'xy-3d' | '4panel';

export interface NeuroglancerOptions {
    preset?: NeuroglancerPreset;
    layout?: NeuroglancerLayout;
    host?: string;
    position?: number[];
    crossSectionScale?: number;
    projectionScale?: number;
}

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

export interface OmeZarrChannel {
    index: number;
    label: string;
    color: string;
    active: boolean;
    window?: { min?: number; max?: number; start: number; end: number };
}

export interface OmeZarrDisplayMetadata {
    axes: string[];
    shape: number[];
    position: number[];
    primaryArrayPath: string;
    multiscaleValid: boolean;
    invalidScaleLevels: string[];
    spatialDimensions: number;
    channelAxis?: string;
    channelOrigin: number;
    channelCount: number;
    channels: OmeZarrChannel[];
    recommendedLayout: NeuroglancerLayout;
    hasPublisherDisplaySettings: boolean;
    rgbLike: boolean;
}

export interface OmeZarrDisplaySettings {
    mode: 'single' | 'composite';
    channelIndex: number;
    useRecommendedContrast: boolean;
}

export interface OmeZarrNeuroglancerOptions extends NeuroglancerOptions {
    metadata?: OmeZarrDisplayMetadata;
    display?: OmeZarrDisplaySettings;
}

const OME_CHANNEL_COLORS = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff'];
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

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord | undefined {
    return value && typeof value === 'object' && !Array.isArray(value) ? (value as JsonRecord) : undefined;
}

function asRecordArray(value: unknown): JsonRecord[] {
    return Array.isArray(value) ? value.map(asRecord).filter((item): item is JsonRecord => !!item) : [];
}

function normalizeHexColor(value: unknown, fallback: string): string {
    if (typeof value !== 'string') return fallback;
    const color = value.startsWith('#') ? value : `#${value}`;
    return /^#[0-9a-f]{6}$/i.test(color) ? color.toLowerCase() : fallback;
}

function numberOrUndefined(value: unknown): number | undefined {
    return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

async function fetchJsonIfPresent(url: string): Promise<JsonRecord | undefined> {
    try {
        const response = await fetch(url, { mode: 'cors' });
        if (!response.ok) return undefined;
        return asRecord(await response.json());
    } catch {
        return undefined;
    }
}

function getSampleWindow(values: number[]): { start: number; end: number; score: number } | undefined {
    const finite = values.filter(Number.isFinite).sort((a, b) => a - b);
    if (finite.length < 8) return undefined;
    const quantile = (fraction: number) => finite[Math.min(finite.length - 1, Math.floor(finite.length * fraction))];
    let start = quantile(0.005);
    let end = quantile(0.995);
    if (!(end > start)) {
        start = finite[0];
        end = finite[finite.length - 1];
    }
    if (!(end > start)) return undefined;

    // Entropy is scale-independent and favors structured signal over constant
    // or empty channels, even when channels use very different numeric ranges.
    const bins = new Array<number>(32).fill(0);
    finite.forEach((value) => {
        const normalized = Math.max(0, Math.min(0.999999, (value - start) / (end - start)));
        bins[Math.floor(normalized * bins.length)] += 1;
    });
    const score = bins.reduce((entropy, count) => {
        if (!count) return entropy;
        const probability = count / finite.length;
        return entropy - probability * Math.log2(probability);
    }, 0);
    return { start, end, score };
}

async function sampleOmeZarrChannels(
    root: string,
    arrayPath: string,
    channelAxisIndex: number,
    channelCount: number
): Promise<Map<number, { start: number; end: number; score: number }>> {
    const samples = new Map<number, { start: number; end: number; score: number }>();
    try {
        const { FetchStore, open } = await import('zarrita');
        const array = await open(new FetchStore(`${root}${arrayPath}/`), { kind: 'array' });
        const chunkElements = array.chunks.reduce((product, size) => product * size, 1);
        if (!Number.isFinite(chunkElements) || chunkElements > 2_000_000) return samples;

        const baseCoordinates = array.shape.map((size, axis) =>
            axis === channelAxisIndex ? 0 : Math.floor(size / 2 / array.chunks[axis])
        );
        const chunkCache = new Map<number, Awaited<ReturnType<typeof array.getChunk>>>();
        const channelsToSample = Math.min(channelCount, 32);
        for (let channelIndex = 0; channelIndex < channelsToSample; channelIndex += 1) {
            const channelChunk = Math.floor(channelIndex / array.chunks[channelAxisIndex]);
            if (chunkCache.size >= 8 && !chunkCache.has(channelChunk)) break;
            let chunk = chunkCache.get(channelChunk);
            if (!chunk) {
                const coordinates = [...baseCoordinates];
                coordinates[channelAxisIndex] = channelChunk;
                chunk = await array.getChunk(coordinates);
                chunkCache.set(channelChunk, chunk);
            }
            const localChannel = channelIndex % array.chunks[channelAxisIndex];
            const stride = chunk.stride[channelAxisIndex];
            const values: number[] = [];
            const chunkData = chunk.data as unknown as ArrayLike<unknown>;
            for (let offset = 0; offset < chunkData.length; offset += 1) {
                if (Math.floor(offset / stride) % chunk.shape[channelAxisIndex] !== localChannel) continue;
                values.push(Number(chunkData[offset]));
            }
            const window = getSampleWindow(values);
            if (window) samples.set(channelIndex, window);
        }
    } catch {
        // Sampling is an enhancement. Metadata-only viewing remains available
        // when a codec, private object, or bucket policy prevents it.
    }
    return samples;
}

async function sampleOmeZarrScalar(
    root: string,
    arrayPath: string
): Promise<{ start: number; end: number; score: number } | undefined> {
    try {
        const { FetchStore, open } = await import('zarrita');
        const array = await open(new FetchStore(`${root}${arrayPath}/`), { kind: 'array' });
        const chunkElements = array.chunks.reduce((product, size) => product * size, 1);
        // A scalar preview reads exactly one chunk from the smallest pyramid
        // level. Keep a hard decoded-size ceiling and subsample its values so
        // unusual chunk layouts cannot create unbounded browser work.
        if (!Number.isFinite(chunkElements) || chunkElements > 20_000_000) return undefined;

        const coordinates = array.shape.map((size, axis) => Math.floor(size / 2 / array.chunks[axis]));
        const chunk = await array.getChunk(coordinates);
        const validShape = array.shape.map((size, axis) =>
            Math.min(array.chunks[axis], size - coordinates[axis] * array.chunks[axis])
        );
        const validElements = validShape.reduce((product, size) => product * size, 1);
        const sampleStep = Math.max(1, Math.ceil(validElements / 100_000));
        const values: number[] = [];
        let visited = 0;

        const visit = (axis: number, offset: number) => {
            if (axis === validShape.length) {
                if (visited % sampleStep === 0) values.push(Number((chunk.data as ArrayLike<unknown>)[offset]));
                visited += 1;
                return;
            }
            for (let index = 0; index < validShape[axis]; index += 1) {
                visit(axis + 1, offset + index * chunk.stride[axis]);
            }
        };
        visit(0, 0);
        return getSampleWindow(values);
    } catch {
        return undefined;
    }
}

function getDeclaredScale(dataset: JsonRecord, axisCount: number): number[] | undefined {
    const transformations = asRecordArray(dataset.coordinateTransformations);
    const scaleTransform = transformations.find((transform) => transform.type === 'scale');
    if (!Array.isArray(scaleTransform?.scale) || scaleTransform.scale.length !== axisCount) return undefined;
    const scale = scaleTransform.scale.map(Number);
    return scale.every((value) => Number.isFinite(value) && value > 0) ? scale : undefined;
}

function getDeclaredTranslation(dataset: JsonRecord, axisCount: number): number[] | undefined {
    const transformations = asRecordArray(dataset.coordinateTransformations);
    const translationTransform = transformations.find((transform) => transform.type === 'translation');
    if (!Array.isArray(translationTransform?.translation) || translationTransform.translation.length !== axisCount) {
        return undefined;
    }
    const translation = translationTransform.translation.map(Number);
    return translation.every(Number.isFinite) ? translation : undefined;
}

function spatialScaleMatchesShape(
    baseShape: number[],
    levelShape: number[],
    baseScale: number[],
    levelScale: number[],
    spatialAxisIndexes: number[]
): boolean {
    return spatialAxisIndexes.every((axisIndex) => {
        const declaredRatio = levelScale[axisIndex] / baseScale[axisIndex];
        const expectedSize = baseShape[axisIndex] / declaredRatio;
        const actualSize = levelShape[axisIndex];
        if (!Number.isFinite(expectedSize) || !Number.isFinite(actualSize) || actualSize <= 0) return false;

        // Pyramid generators must emit integer shapes and commonly use floor,
        // ceil, or nearest rounding at each level. Compare dimensions rather
        // than ratios so one-pixel rounding remains valid on small axes (for
        // example 191 -> 95), while materially incorrect scale declarations
        // still trigger the safe primary-array fallback.
        return Math.abs(actualSize - expectedSize) <= 1;
    });
}

/**
 * Read only OME/Zarr metadata documents. This never lists or walks a store and
 * never requests chunk data.
 */
export async function inspectOmeZarrDisplayMetadata(
    storeUrl: string,
    options: { sample?: boolean } = {}
): Promise<OmeZarrDisplayMetadata | null> {
    const root = storeUrl.endsWith('/') ? storeUrl : `${storeUrl}/`;
    const zarrV3 = await fetchJsonIfPresent(`${root}zarr.json`);
    const zarrV2Attrs = zarrV3 ? undefined : await fetchJsonIfPresent(`${root}.zattrs`);
    const rootAttributes = asRecord(zarrV3?.attributes) || zarrV2Attrs || {};
    const ome = asRecord(rootAttributes.ome);
    const multiscales = asRecordArray(ome?.multiscales ?? rootAttributes.multiscales);
    const multiscale = multiscales[0];
    if (!multiscale) return null;

    const axisRecords = Array.isArray(multiscale.axes)
        ? multiscale.axes.map((axis) => (typeof axis === 'string' ? { name: axis } : asRecord(axis) || {}))
        : [];
    const axes = axisRecords.map((axis) => (typeof axis.name === 'string' ? axis.name : '')).filter(Boolean);
    const spatialDimensions = axisRecords.filter(
        (axis) => axis.type === 'space' || ['x', 'y', 'z'].includes(String(axis.name).toLowerCase())
    ).length;
    const channelAxisIndex = axisRecords.findIndex(
        (axis) => axis.type === 'channel' || ['c', 'channel'].includes(String(axis.name).toLowerCase())
    );
    const channelAxis = channelAxisIndex >= 0 ? axes[channelAxisIndex] : undefined;

    const datasets = asRecordArray(multiscale.datasets);
    const firstDatasetPath = typeof datasets[0]?.path === 'string' ? datasets[0].path.replace(/^\/+|\/+$/g, '') : '';
    const consolidated = asRecord(zarrV3?.consolidated_metadata);
    const consolidatedMetadata = asRecord(consolidated?.metadata);
    let arrayMetadata = firstDatasetPath ? asRecord(consolidatedMetadata?.[firstDatasetPath]) : undefined;
    if (!arrayMetadata && firstDatasetPath) {
        arrayMetadata =
            (await fetchJsonIfPresent(`${root}${firstDatasetPath}/zarr.json`)) ||
            (await fetchJsonIfPresent(`${root}${firstDatasetPath}/.zarray`));
    }
    const shape = Array.isArray(arrayMetadata?.shape) ? arrayMetadata.shape : [];
    const rawCount = channelAxisIndex >= 0 ? Number(shape[channelAxisIndex]) : 1;
    const channelCount = Number.isInteger(rawCount) && rawCount > 0 ? Math.min(rawCount, 256) : 1;

    const omero = asRecord(ome?.omero) || asRecord(rootAttributes.omero);
    const publisherChannels = asRecordArray(omero?.channels);
    const hasPublisherDisplaySettings = publisherChannels.length > 0;
    const labels = publisherChannels.map((channel) => String(channel.label || '').toLowerCase());
    const rgbLike =
        channelCount >= 3 &&
        channelCount <= 4 &&
        ['r', 'g', 'b'].every((needle) => labels.some((label) => label === needle || label.includes(needle)));

    const sampledChannels =
        !hasPublisherDisplaySettings && firstDatasetPath && channelAxisIndex >= 0 && options.sample !== false
            ? await sampleOmeZarrChannels(root, firstDatasetPath, channelAxisIndex, channelCount)
            : new Map<number, { start: number; end: number; score: number }>();
    if (!hasPublisherDisplaySettings && channelAxisIndex < 0 && options.sample !== false) {
        const smallestDataset = datasets[datasets.length - 1];
        const smallestPath =
            typeof smallestDataset?.path === 'string' ? smallestDataset.path.replace(/^\/+|\/+$/g, '') : '';
        if (smallestPath) {
            const scalarWindow = await sampleOmeZarrScalar(root, smallestPath);
            if (scalarWindow) sampledChannels.set(0, scalarWindow);
        }
    }
    const bestSampledChannel = [...sampledChannels.entries()].sort(
        (left, right) => right[1].score - left[1].score
    )[0]?.[0];

    const channels = Array.from({ length: channelCount }, (_, index): OmeZarrChannel => {
        const publisher = publisherChannels[index] || {};
        const window = asRecord(publisher.window);
        const start = numberOrUndefined(window?.start);
        const end = numberOrUndefined(window?.end);
        const sampled = sampledChannels.get(index);
        return {
            index,
            label: typeof publisher.label === 'string' && publisher.label ? publisher.label : `Channel ${index + 1}`,
            color: normalizeHexColor(publisher.color, OME_CHANNEL_COLORS[index % OME_CHANNEL_COLORS.length]),
            active:
                typeof publisher.active === 'boolean'
                    ? publisher.active
                    : rgbLike
                      ? index < 3
                      : index === (bestSampledChannel ?? 0),
            ...(start !== undefined && end !== undefined
                ? {
                      window: {
                          min: numberOrUndefined(window?.min),
                          max: numberOrUndefined(window?.max),
                          start,
                          end,
                      },
                  }
                : sampled
                  ? { window: { start: sampled.start, end: sampled.end } }
                  : {}),
        };
    });

    const spatialAxisIndexes = axisRecords
        .map((axis, index) =>
            axis.type === 'space' || ['x', 'y', 'z'].includes(String(axis.name).toLowerCase()) ? index : -1
        )
        .filter((index) => index >= 0);
    const baseShape = shape.map(Number);
    const baseScale = getDeclaredScale(datasets[0] || {}, axes.length) || new Array<number>(axes.length).fill(1);
    const baseTranslation = getDeclaredTranslation(datasets[0] || {}, axes.length);
    const invalidScaleLevels: string[] = [];
    for (const dataset of datasets.slice(1, 32)) {
        const path = typeof dataset.path === 'string' ? dataset.path.replace(/^\/+|\/+$/g, '') : '';
        if (!path) continue;
        let levelMetadata = asRecord(consolidatedMetadata?.[path]);
        if (!levelMetadata) {
            levelMetadata =
                (await fetchJsonIfPresent(`${root}${path}/zarr.json`)) ||
                (await fetchJsonIfPresent(`${root}${path}/.zarray`));
        }
        const levelShape = Array.isArray(levelMetadata?.shape) ? levelMetadata.shape.map(Number) : [];
        const levelScale = getDeclaredScale(dataset, axes.length);
        if (
            levelShape.length !== baseShape.length ||
            !levelScale ||
            !spatialScaleMatchesShape(baseShape, levelShape, baseScale, levelScale, spatialAxisIndexes)
        ) {
            invalidScaleLevels.push(path);
        }
    }

    return {
        axes,
        shape: shape.map(Number),
        // Neuroglancer applies positional array values in source-dimension
        // order. Preserve the OME axis order instead of forcing x/y/z, which
        // can put the initial view outside the volume for z/y/x stores.
        position: axes
            .map((axisName, index) => ({ axisName: axisName.toLowerCase(), index }))
            .filter(({ axisName }) => ['x', 'y', 'z'].includes(axisName))
            .map(({ index }) => Number(shape[index]) / 2),
        primaryArrayPath: firstDatasetPath,
        multiscaleValid: invalidScaleLevels.length === 0,
        invalidScaleLevels,
        spatialDimensions,
        channelAxis,
        channelOrigin: channelAxisIndex >= 0 ? baseTranslation?.[channelAxisIndex] ?? 0 : 0,
        channelCount,
        channels,
        recommendedLayout: spatialDimensions >= 3 ? '4panel' : 'xy',
        hasPublisherDisplaySettings,
        rgbLike,
    };
}

export function getDefaultOmeZarrDisplaySettings(metadata: OmeZarrDisplayMetadata): OmeZarrDisplaySettings {
    const active = metadata.channels.filter((channel) => channel.active);
    return {
        mode: metadata.channelCount > 1 ? 'composite' : 'single',
        channelIndex: active[0]?.index ?? 0,
        useRecommendedContrast: metadata.channels.some((channel) => !!channel.window),
    };
}

/**
 * Ensure NIfTI source URL has the correct suffix for Neuroglancer.
 * Only appends the suffix when the URL actually has a NIfTI file extension.
 * For extensionless URLs (e.g. DANDI S3 blob URLs), Neuroglancer can auto-detect the format.
 */
function ensureNiftiSuffix(src: string): string {
    if (src.endsWith('|nifti:') || src.endsWith('|gzip:|nifti:')) {
        return src;
    }
    if (src.endsWith('.nii.gz')) {
        return src + '|gzip:|nifti:';
    }
    if (src.endsWith('.nii')) {
        return src + '|nifti:';
    }
    // Extensionless URL (e.g. DANDI S3 blob) — don't append suffix,
    // Neuroglancer can auto-detect NIfTI format from the file headers.
    return src;
}

/**
 * Ensure Zarr source URL has the correct suffix for Neuroglancer
 */
function ensureZarrSuffix(src: string): string {
    if (src.endsWith('|zarr2:')) {
        return src;
    }
    if (src.endsWith('/')) {
        return src + '|zarr2:';
    }
    return src + '/|zarr2:';
}

/**
 * Extract layer name from source URL
 */
function extractLayerName(src: string): string {
    return src.split('/').pop()?.split('?')[0]?.split('|')[0] || 'layer';
}

/**
 * Generate Neuroglancer URL for NIfTI files
 */
export function generateNiftiNeuroglancerUrl(src: string, options: NeuroglancerOptions = {}): string {
    const {
        preset = 'bold',
        layout = '4panel',
        host = 'https://neuroglancer-demo.appspot.com',
        position = [0, 0, 0, 0],
        crossSectionScale = 1,
        projectionScale = 512,
    } = options;

    const processedSrc = ensureNiftiSuffix(src);
    const name = extractLayerName(processedSrc);

    // For extensionless URLs (e.g. DANDI S3 blobs), use a minimal config
    // that lets Neuroglancer auto-detect format and intensity range.
    const hasNiftiExtension = /\.nii(\.gz)?$/i.test(src);

    const dimensions: Record<string, [number, string]> = {
        x: [1e-3, 'm'],
        y: [1e-3, 'm'],
        z: [1e-3, 'm'],
    };
    // Only add time dimension for files with explicit NIfTI extension
    if (hasNiftiExtension) {
        dimensions.t = [1, 's'];
    }

    const layer: Record<string, unknown> = {
        type: 'image',
        source: processedSrc,
        name,
        tab: 'source',
    };

    // Only add shaderControls for files with explicit NIfTI extension
    if (hasNiftiExtension) {
        const presetData = NEUROGLANCER_PRESETS[preset];
        layer.shaderControls = {
            normalized: {
                range: [presetData.range[0], presetData.range[1]],
                window: [presetData.window[0], presetData.window[1]],
            },
        };
    }

    const state: Record<string, unknown> = {
        layout,
        dimensions,
        crossSectionScale,
        projectionScale: hasNiftiExtension ? projectionScale : 256,
        layers: [layer],
        selectedLayer: { visible: true, layer: name },
    };

    // Only set position for files with explicit NIfTI extension;
    // for extensionless URLs (DANDI blobs) omit it so Neuroglancer auto-centers.
    if (hasNiftiExtension) {
        state.position = position;
    }

    const payload = encodeURIComponent(JSON.stringify(state));
    return `${host}/#!${payload}`;
}

/**
 * Generate Neuroglancer URL for Zarr files with data-type specific configurations
 */
export function generateZarrNeuroglancerUrl(src: string, options: NeuroglancerOptions = {}): string {
    // Determine data type based on the source URL
    const isSliceData = /Slice_\d+/i.test(src);
    const isPosData = /Pos\d+/i.test(src);

    // Set default configurations based on data type
    let defaultConfig: Partial<NeuroglancerOptions>;
    let dimensions: Record<string, [number, string]>;
    let shaderControls:
        | {
              normalized: {
                  range: [number, number];
                  window: [number, number];
              };
          }
        | undefined;

    if (isPosData) {
        // Tract-tracing data configuration
        defaultConfig = {
            layout: 'xz', // Use XZ cross-sectional view
            position: [16885, -45040, -8497, 0], // Center position for tract-tracing data based on actual data coordinates
            crossSectionScale: 4,
            projectionScale: 4096,
        };
        // Try 3D dimensions for tract-tracing
        dimensions = {
            x: [1e-6, 'm'],
            y: [1e-6, 'm'],
            z: [1e-6, 'm'],
        };
        // Use actual measured intensity range for tract-tracing data
        const tractPreset = NEUROGLANCER_PRESETS.tractTracing;
        shaderControls = {
            normalized: {
                range: [tractPreset.range[0], tractPreset.range[1]],
                window: [tractPreset.window[0], tractPreset.window[1]],
            },
        };
    } else if (isSliceData) {
        // PS-OCT data configuration
        defaultConfig = {
            layout: 'xy',
            position: [2225, 2528], // Optimized for PS-OCT
            crossSectionScale: 1,
            projectionScale: 1024,
        };
        // 2D dimensions for PS-OCT
        dimensions = { x: [1, ''], y: [1, ''] };
        // Use PS-OCT intensity preset
        const psoctPreset = NEUROGLANCER_PRESETS.psoct;
        shaderControls = {
            normalized: {
                range: [psoctPreset.range[0], psoctPreset.range[1]],
                window: [psoctPreset.window[0], psoctPreset.window[1]],
            },
        };
    } else {
        // Generic Zarr data configuration
        defaultConfig = {
            layout: 'xy',
            position: [500, 500],
            crossSectionScale: 1,
            projectionScale: 1024,
        };
        dimensions = { x: [1, ''], y: [1, ''] };
        // Use a moderate intensity range for unknown data
        shaderControls = {
            normalized: {
                range: [0, 1000],
                window: [0, 1000],
            },
        };
    }

    const {
        layout,
        host = 'https://neuroglancer-demo.appspot.com',
        position,
        crossSectionScale,
        projectionScale,
    } = { ...defaultConfig, ...options };

    const processedSrc = ensureZarrSuffix(src);
    const layerName =
        processedSrc.replace('/|zarr2:', '').replace('|zarr2:', '').replace(/\/$/, '').split('/').pop() || 'zarr';

    const state = {
        layout,
        dimensions,
        position,
        crossSectionScale,
        projectionScale,
        layers: [
            {
                type: 'image',
                source: processedSrc,
                name: layerName,
                tab: 'source',
                ...(shaderControls && { shaderControls }),
            },
        ],
        selectedLayer: { visible: true, layer: layerName },
    };

    const payload = encodeURIComponent(JSON.stringify(state));
    return `${host}/#!${payload}`;
}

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

/** Build a browser-safe HTTPS root for an object-store prefix. */
export function buildPublicS3StoreUrl(bucket: string, prefix: string): string {
    const normalizedPrefix = prefix.replace(/^\/+/, '').replace(/\/+$/, '');
    if (!bucket || !normalizedPrefix || normalizedPrefix.split('/').includes('..')) {
        throw new Error('Invalid S3 store location');
    }
    const encodedPrefix = normalizedPrefix.split('/').map(encodeURIComponent).join('/');
    const host = bucket === 'apex-connects' ? `${bucket}.s3.us-east-2.amazonaws.com` : `${bucket}.s3.amazonaws.com`;
    return `https://${host}/${encodedPrefix}/`;
}

/** Build a browser-safe HTTPS URL for one object (without a store trailing slash). */
export function buildPublicS3ObjectUrl(bucket: string, key: string): string {
    const normalizedKey = key.replace(/^\/+/, '').replace(/\/+$/, '');
    if (!bucket || !normalizedKey || normalizedKey.split('/').includes('..')) {
        throw new Error('Invalid S3 object location');
    }
    const encodedKey = normalizedKey.split('/').map(encodeURIComponent).join('/');
    const host = bucket === 'apex-connects' ? `${bucket}.s3.us-east-2.amazonaws.com` : `${bucket}.s3.amazonaws.com`;
    return `https://${host}/${encodedKey}`;
}

/**
 * Check if a file is a NIfTI file based on its extension
 */
export function isNiftiFile(filename: string): boolean {
    const lowercaseName = filename.toLowerCase();
    return lowercaseName.endsWith('.nii') || lowercaseName.endsWith('.nii.gz');
}

/**
 * Check if a file is a Zarr file/directory or a Zarr slice folder
 */
export function isZarrFile(filename: string): boolean {
    const lowercaseName = filename.toLowerCase();
    return (
        lowercaseName.endsWith('.zarr') ||
        lowercaseName.includes('.zarr/') ||
        /^Slice_\d+$/i.test(filename) ||
        /Pos\d+$/i.test(filename)
    );
}

/**
 * Detect neuroimaging file type and generate appropriate Neuroglancer URL
 */
export function generateNeuroglancerUrl(
    src: string,
    filename: string,
    options: NeuroglancerOptions = {}
): string | null {
    if (isNiftiFile(filename)) {
        return generateNiftiNeuroglancerUrl(src, options);
    }

    if (isZarrFile(filename)) {
        return generateZarrNeuroglancerUrl(src, options);
    }

    return null;
}

/**
 * Extract Zarr base path from a slice path
 * Example: "CMC/PS-OCT/Moe/Zarr/Moe_151_153_new.zarr/Slice_152/" → "CMC/PS-OCT/Moe/Zarr/Moe_151_153_new.zarr/"
 */
export function extractZarrBasePath(path: string): string {
    const zarrMatch = path.match(/(.*\.zarr)\//);
    return zarrMatch ? zarrMatch[1] + '/' : path;
}

/**
 * Parse slice number from Zarr slice path
 * Example: "Slice_152" → 152
 */
export function parseSliceNumber(sliceName: string): number | null {
    const match = sliceName.match(/Slice_(\d+)/i);
    return match ? parseInt(match[1], 10) : null;
}

/**
 * Parse position number from Zarr position path (for tract-tracing data)
 * Example: "Pos0" → 0, "Pos2" → 2
 */
export function parsePositionNumber(positionName: string): number | null {
    const match = positionName.match(/Pos(\d+)/i);
    return match ? parseInt(match[1], 10) : null;
}

/**
 * Determine Zarr content type based on folder structure
 * Returns 'slice' for PS-OCT data with Slice_ folders, 'position' for tract-tracing data with Pos folders
 */
export function getZarrContentType(folderName: string): 'slice' | 'position' | 'unknown' {
    if (/^Slice_\d+$/i.test(folderName)) {
        return 'slice';
    }
    if (/Pos\d+$/i.test(folderName)) {
        return 'position';
    }
    return 'unknown';
}
