import type { IDatatypeVisualizerOption } from '@/domains/datatype/Datatype.model';
import neurosiftLogo from '@/assets/neurosift.png';

export const MAX_COMPARE_DATASETS = 4;
export const NEUROSIFT_OPTION: IDatatypeVisualizerOption = {
    _id: 'external-neurosift',
    ui: 'neurosift',
    name: 'Neurosift',
    avatar: neurosiftLogo,
    desc: 'Explore this NWB file without downloading it.',
};
export const NEUROSIFT_BASE_URL = 'https://neurosift.app';
export const TIFF_OPTION: IDatatypeVisualizerOption = {
    _id: 'external-tiff',
    ui: 'tiff',
    name: 'TIFF Viewer',
    desc: 'Inspect this TIFF directly from project storage.',
};
export const NEUROGLANCER_UI_IDS = new Set(['neuroglancer', 'zarrview']);
// Volume web tools must retain their selected viewer instead of being rendered in Niivue.
export const DIRECT_NIIVUE_UIS = new Set(['niivue', 'tractview', 'surfaces']);
export const VOLUME_EXTENSIONS = ['.nii', '.nii.gz', '.nrrd', '.mgh', '.mgz'];
export const MESH_EXTENSIONS = ['.tck', '.trk', '.vtk', '.gii', '.mz3', '.obj', '.stl', '.ply'];
export const DATASET_COMPARE_CODE_COLORS = ['#2563eb', '#d97706', '#059669', '#dc2626', '#7c3aed', '#db2777'];
