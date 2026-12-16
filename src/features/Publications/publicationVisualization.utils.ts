import { IPublicationGroupInteractiveVisualization } from '@/domains/publication/Publication.model';
import type { IPublicationVisualizationFile } from '@/domains/publication/publicationQueries';

const volumeFiles: Record<string, { key: string; filename: string }> = {
    'neuro/anat/t1w': { key: 't1', filename: 't1.nii.gz' },
    'neuro/anat/t2w': { key: 't2', filename: 't2.nii.gz' },
    'neuro/anat/flair': { key: 'flair', filename: 'flair.nii.gz' },
    'neuro/mask': { key: 'mask', filename: 'mask.nii.gz' },
    'neuro/peaks': { key: 'peaks', filename: 'peaks.nii.gz' },
};

const meshExtensions = ['.tck', '.trk', '.gii', '.mz3', '.obj', '.stl', '.vtk'];

export function resolvePublicationGroup<Group extends { _id?: string }>(groups: Group[], groupRef: string) {
    const byId = groups.find((group) => group._id === groupRef);
    if (byId) return byId;

    const index = Number.parseInt(groupRef, 10);
    return Number.isNaN(index) ? undefined : groups[index];
}

export function resolveVolumeFilename(visualization: IPublicationGroupInteractiveVisualization) {
    const configured = volumeFiles[visualization.datatype || ''];
    if (configured) return visualization.files?.[configured.key] || configured.filename;

    return visualization.files?.volume || visualization.files?.file || Object.values(visualization.files || {})[0];
}

export function getListedFileName(file: IPublicationVisualizationFile) {
    return file.name || file.filename || '';
}

export function filterMeshFiles(files: IPublicationVisualizationFile[]) {
    return files
        .filter((file) => {
            const name = getListedFileName(file).toLowerCase();
            return meshExtensions.some((extension) => name.endsWith(extension));
        })
        .sort((left, right) => getListedFileName(left).localeCompare(getListedFileName(right)));
}
