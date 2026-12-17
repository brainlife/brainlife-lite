import type { NeuroglancerLayout } from './neuroglancer.utils';
import { sampleOmeZarrChannels, sampleOmeZarrScalar, type SampleWindow } from './omeZarrSampling.utils';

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

const OME_CHANNEL_COLORS = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff'];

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
            : new Map<number, SampleWindow>();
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
