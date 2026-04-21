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
