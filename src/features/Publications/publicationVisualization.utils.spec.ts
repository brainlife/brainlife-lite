import { describe, expect, it } from 'vitest';
import { filterMeshFiles, resolvePublicationGroup, resolveVolumeFilename } from './publicationVisualization.utils';

describe('publication visualization helpers', () => {
    it('resolves stable group ids before legacy indexes', () => {
        const groups = [{ _id: 'group-a' }, { _id: 'group-b' }];

        expect(resolvePublicationGroup(groups, 'group-b')).toBe(groups[1]);
        expect(resolvePublicationGroup(groups, '0')).toBe(groups[0]);
    });

    it('uses datatype defaults and persisted filename overrides', () => {
        expect(resolveVolumeFilename({ datatype: 'neuro/anat/t1w' })).toBe('t1.nii.gz');
        expect(resolveVolumeFilename({ datatype: 'neuro/anat/t1w', files: { t1: 'anat/sub 01.nii.gz' } })).toBe(
            'anat/sub 01.nii.gz'
        );
    });

    it('keeps NiiVue-compatible volume and mesh files', () => {
        const files = [{ name: 'tracts/a.tck' }, { filename: 'surface/lh.gii' }, { name: 'notes.txt' }];

        expect(filterMeshFiles(files)).toEqual([files[1], files[0]]);
    });
});
