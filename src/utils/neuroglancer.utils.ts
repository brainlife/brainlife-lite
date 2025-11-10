// Neuroglancer URL generation utilities
// Based on the Python scripts for generating Neuroglancer viewer URLs

export interface NeuroglancerPresets {
    bold: { range: [number, number]; window: [number, number] };
    t1: { range: [number, number]; window: [number, number] };
    t2: { range: [number, number]; window: [number, number] };
    dwi: { range: [number, number]; window: [number, number] };
}

export const NEUROGLANCER_PRESETS: NeuroglancerPresets = {
    bold: { range: [0, 2000], window: [-400, 2000] },
    t1: { range: [0, 1500], window: [0, 1500] },
    t2: { range: [0, 3000], window: [0, 3000] },
    dwi: { range: [0, 4000], window: [0, 4000] },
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

/**
 * Ensure NIfTI source URL has the correct suffix for Neuroglancer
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
    // Unknown extension? assume user knows—append nifti to force the reader.
    return src + '|nifti:';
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
    const presetData = NEUROGLANCER_PRESETS[preset];

    const shader = {
        normalized: {
            range: [presetData.range[0], presetData.range[1]],
            window: [presetData.window[0], presetData.window[1]],
        },
    };

    const state = {
        layout,
        dimensions: {
            x: [1e-3, 'm'],
            y: [1e-3, 'm'],
            z: [1e-3, 'm'],
            t: [1, 's'],
        },
        position,
        crossSectionScale,
        projectionScale,
        layers: [
            {
                type: 'image',
                source: processedSrc,
                name,
                tab: 'source',
                shaderControls: shader,
            },
        ],
        selectedLayer: { visible: true, layer: name },
    };

    const payload = encodeURIComponent(JSON.stringify(state));
    return `${host}/#!${payload}`;
}

/**
 * Generate Neuroglancer URL for Zarr files
 */
export function generateZarrNeuroglancerUrl(src: string, options: NeuroglancerOptions = {}): string {
    const {
        layout = 'xy',
        host = 'https://neuroglancer-demo.appspot.com',
        position = [2225, 2528],
        crossSectionScale = 1,
        projectionScale = 1024,
    } = options;

    const processedSrc = ensureZarrSuffix(src);
    const layerName =
        processedSrc.replace('/|zarr2:', '').replace('|zarr2:', '').replace(/\/$/, '').split('/').pop() || 'zarr';

    const state = {
        layout,
        dimensions: { x: [1, ''], y: [1, ''] }, // 2D view
        position,
        crossSectionScale,
        projectionScale,
        layers: [
            {
                type: 'image',
                source: processedSrc,
                name: layerName,
            },
        ],
        selectedLayer: { visible: true, layer: layerName },
    };

    const payload = encodeURIComponent(JSON.stringify(state));
    return `${host}/#!${payload}`;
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
    return lowercaseName.endsWith('.zarr') || lowercaseName.includes('.zarr/') || /^Slice_\d+$/i.test(filename);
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
    const match = sliceName.match(/Slice_(\d+)/);
    return match ? parseInt(match[1], 10) : null;
}
