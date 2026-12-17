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
