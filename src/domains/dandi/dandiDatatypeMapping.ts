export const DANDI_NIFTI_DATATYPES = [
    { id: '6aa9af7fdeee1367b4399845', name: 'neuro/microscopy/nifti' },
    { id: '5a281aee2c214c9ba83ce620', name: 'neuro/mask' },
] as const;

export function suggestedDandiDatatype(dandiset: string, path: string): string | undefined {
    // These assignments were reviewed for this dataset, not inferred for arbitrary NIfTI files.
    if (dandiset !== '000724') return undefined;
    const match = path.match(
        /^derivatives\/micr\/sub-(MR271|NPBB328)\/sub-\1_stain-[^/_]+_seg-[^/_]+_desc-(raw|gt)_SPIM\.nii\.gz$/
    );
    if (!match) return undefined;
    return DANDI_NIFTI_DATATYPES[match[2] === 'raw' ? 0 : 1].id;
}

export function canRegisterDandiAsset(path: string): boolean {
    return /\.(nwb|nii\.gz)$/i.test(path);
}

export function isDandiNiftiDatatype(datatype?: string): boolean {
    return DANDI_NIFTI_DATATYPES.some((item) => item.id === datatype);
}

export function assetNeedsMapping(path: string, datatype?: string) {
    return /\.nii\.gz$/i.test(path) && !isDandiNiftiDatatype(datatype);
}

export function mappingsAreComplete(assets: { path: string; asset_id: string }[], mappings: Record<string, string>) {
    return assets.every(
        (asset) => canRegisterDandiAsset(asset.path) && !assetNeedsMapping(asset.path, mappings[asset.asset_id])
    );
}
