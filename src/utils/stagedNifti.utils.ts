// Staged volumes must use the installed viewer rather than production /view/.
const VOLUMES: Record<string, [string, string]> = {
    'neuro/anat/t1w': ['t1', 't1.nii.gz'],
    'neuro/t1w': ['t1', 't1.nii.gz'],
    'neuro/anat/t2w': ['t2', 't2.nii.gz'],
    'neuro/anat/flair': ['flair', 'flair.nii.gz'],
    'neuro/mask': ['mask', 'mask.nii.gz'],
    'neuro/microscopy/nifti': ['image', 'image.nii.gz'],
    'neuro/peaks': ['peaks', 'peaks.nii.gz'],
};

export function stagedNiftiSource(options: {
    taskId: string;
    datatype?: string;
    subdir?: string;
    files?: Record<string, unknown> | null;
    apiUrl: string;
    token: string | null;
}) {
    const definition = VOLUMES[options.datatype || ''];
    if (!definition) return null;
    const [slot, defaultName] = definition;
    const mapped = options.files?.[slot];
    const file = typeof mapped === 'string' && mapped ? mapped : defaultName;
    const isMask = options.datatype === 'neuro/mask';
    if (/^https:\/\//i.test(file)) return { fileUrl: file, fileName: defaultName, isMask };
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(file)) throw new Error('Unsupported volume URL');
    const path = [options.subdir, file].filter(Boolean).join('/').split('/').map(encodeURIComponent).join('/');
    const base = options.apiUrl.replace(/\/?$/, '/');
    const url = new URL(`${base}task/download/${encodeURIComponent(options.taskId)}/${path}`, window.location.origin);
    if (options.token) url.searchParams.set('at', options.token);
    return { fileUrl: url.toString(), fileName: file.split('/').pop() || defaultName, isMask };
}
