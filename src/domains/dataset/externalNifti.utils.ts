import type { IDataset } from '@/domains/dataset/Dataset.model';

export function externalNiftiSource(dataset: IDataset) {
    const datatype = typeof dataset.datatype === 'string' ? undefined : dataset.datatype?.name;
    let slot: 'mask' | 'image' | undefined;
    if (datatype === 'neuro/mask') slot = 'mask';
    else if (datatype === 'neuro/microscopy/nifti') slot = 'image';
    if (dataset.storage !== 'external' || !slot) return null;
    const config = dataset.storage_config as unknown as {
        provider?: string;
        access?: { url?: string };
        files?: { id?: string; filename?: string; source_path?: string; access?: { url?: string } }[];
    };
    if (config?.provider !== 'dandi') return null;
    const file = config.files?.find((item) => item.id === slot);
    const url = file?.access?.url || config.access?.url;
    if (!file || !url) throw new Error('This external NIfTI dataset has no registered file URL.');
    const parsed = new URL(url);
    if (
        parsed.protocol !== 'https:' ||
        !['dandiarchive.s3.amazonaws.com', 'dandiarchive.s3.us-east-2.amazonaws.com'].includes(parsed.hostname)
    ) {
        throw new Error('This external NIfTI dataset has an unsupported public file URL.');
    }
    return { fileUrl: url, fileName: `${slot}.nii.gz`, slot, datatype, isMask: slot === 'mask' };
}

export function externalNiftiViewerUrl(
    dataset: IDataset,
    ui: string,
    source: NonNullable<ReturnType<typeof externalNiftiSource>>
) {
    const config = {
        dataset_id: dataset._id,
        type: ui,
        datatype: source.datatype,
        files: { [source.slot]: source.fileUrl },
    };
    return `https://brainlife.io/view#${btoa(JSON.stringify(config))}`;
}

export function externalNiftiNeuroglancerUrl(source: NonNullable<ReturnType<typeof externalNiftiSource>>) {
    // Supply the codecs explicitly: DANDI blob URLs have no filename extension.
    const state = {
        layout: '4panel',
        layers: [{ type: 'image', name: source.fileName, source: `${source.fileUrl}|gzip:|nifti:` }],
    };
    return `https://neuroglancer-demo.appspot.com/#!${encodeURIComponent(JSON.stringify(state))}`;
}
