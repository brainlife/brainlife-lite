import { describe, expect, it } from 'vitest';
import { EDatasetStatus, IDataset } from '@/domains/dataset/Dataset.model';
import {
    layerFiles,
    selectionError,
    validateScene,
    sceneSize,
    formatBytes,
    isCompatibleSelection,
    COMBO_TYPES,
} from './compatibleViewerScene';

const dataset = (type: string, subject = '01'): IDataset => ({
    _id: type,
    datatype: { name: type },
    meta: { subject },
    status: EDatasetStatus.ARCHIVED,
    storage: 's3fs',
    tags: ['left arcuate'],
});
describe('combined MrView selection', () => {
    it('rejects multiple or missing subjects; allows multiple sessions of the same subject', () => {
        expect(selectionError([dataset('anat/t1w'), dataset('track/tck', '02')])).toMatch(/one subject/);
        expect(selectionError([dataset('anat/t1w', '')])).toMatch(/subject annotation/);
        expect(
            selectionError([
                dataset('anat/t1w'),
                { ...dataset('track/tck'), meta: { subject: '01', session: 'followup' } },
            ])
        ).toBe('');
    });
    it('rejects unsupported, unavailable, and reference-only inputs', () => {
        expect(selectionError([dataset('neuro/nwb')])).toMatch(/only/);
        expect(selectionError([{ ...dataset('anat/t1w'), removed: true }])).toMatch(/stored/);
        expect(selectionError([{ ...dataset('anat/t1w'), storage: 'external' }])).toMatch(/Import/);
    });
    it('offers actual scalar files without presenting tensor coefficients or eigenvectors as scalars', () => {
        const maps = layerFiles(dataset('neuro/tensor'), [
            'fa.nii.gz',
            'ad.nii.gz',
            'md.nii.gz',
            'rd.nii.gz',
            'tensor.nii.gz',
            'v1.nii.gz',
            'notes.txt',
        ]);
        expect(maps.map((file) => file.path)).toEqual(['fa.nii.gz', 'ad.nii.gz', 'md.nii.gz', 'rd.nii.gz']);
        expect(maps.every((file) => file.role === 'overlay')).toBe(true);
    });
    it('keeps original file paths and labels multiple identically named tracts', () => {
        const a = layerFiles(dataset('track/tck'), ['track.tck'])[0];
        const b = layerFiles({ ...dataset('track/tck'), _id: 'other', tags: ['right arcuate'] }, ['track.tck'])[0];
        expect(a.path).toBe(b.path);
        expect(a.label).not.toBe(b.label);
        expect(a.datasetId).not.toBe(b.datasetId);
    });
    it('requires exactly one base and at least one layer, and rejects duplicate or unsafe paths', () => {
        const base = layerFiles(dataset('anat/t1w'), ['t1.nii.gz'])[0];
        const tract = layerFiles(dataset('track/tck'), ['track.tck'])[0];
        expect(() => validateScene({ version: 1, layers: [base, tract] })).not.toThrow();
        expect(() => validateScene({ version: 1, layers: [base] })).toThrow(/one T1w/);
        expect(() => validateScene({ version: 1, layers: [base, base, tract] })).toThrow();
        expect(() => validateScene({ version: 1, layers: [base, tract, tract] })).toThrow(/once/);
        expect(() => validateScene({ version: 1, layers: [base, { ...tract, path: '../track.tck' }] })).toThrow(/path/);
    });
});

it('counts selected bytes once and keeps unknown sizes distinct from zero', () => {
    const files = layerFiles(dataset('neuro/tensor'), [{ name: 'fa.nii.gz', size: 1024 }, { name: 'rd.nii.gz' }]);
    expect(sceneSize(files)).toEqual({ bytes: 1024, unknown: 1 });
    expect(sceneSize(files.slice(0, 1))).toEqual({ bytes: 1024, unknown: 0 });
    expect(formatBytes(1024 ** 3)).toBe('1.0 GiB');
});

it('offers the combined viewer only for one T1w plus compatible layers from the same subject', () => {
    const t1 = dataset('anat/t1w');
    const tensor = dataset('neuro/tensor');
    const tract = dataset('track/tck');
    for (const selection of [
        [t1, tensor],
        [t1, tract],
        [t1, tensor, tract],
        [t1, dataset('tensor')],
        [t1, tract, { ...tract, _id: 'second-tract' }],
    ]) {
        expect(isCompatibleSelection(selection)).toBe(true);
    }
    for (const selection of [
        [],
        [t1],
        [tract],
        [tensor, tract],
        [t1, dataset('anat/t2w')],
        [t1, tract, dataset('neuro/nwb')],
        [t1, { ...t1, _id: 'second-t1' }, tract],
        [t1, dataset('track/tck', '02')],
        [t1, dataset('track/tck', '')],
        [t1, { datatype: 'unresolved-id' }],
    ]) {
        expect(isCompatibleSelection(selection)).toBe(false);
    }
});

it('recognizes full Brainlife datatype names for toolbar selection and modal discovery', () => {
    const types = ['neuro/anat/t1w', 'neuro/tensor', 'neuro/track/tck'];
    const selection = types.map((type) => dataset(type));
    expect(isCompatibleSelection(selection)).toBe(true);
    expect(selectionError(selection)).toBe('');
    expect(types.every((type) => COMBO_TYPES.includes(type))).toBe(true);
    expect(layerFiles(selection[0], ['t1.nii.gz'])[0].role).toBe('base');
    expect(layerFiles(selection[2], ['track.tck'])[0].role).toBe('tract');
    expect(isCompatibleSelection([selection[0], dataset('neuro/anat/t2w')])).toBe(false);
    expect(isCompatibleSelection([selection[0], dataset('neuro/track/tck', '02')])).toBe(false);
});

it('offers ITK-SNAP for same-subject anatomy, scalar maps, masks and parcellations, excluding tracts', () => {
    const inputs = [dataset('neuro/anat/t1w'), dataset('neuro/tensor'), dataset('neuro/mask'), dataset('neuro/parc')];
    expect(isCompatibleSelection(inputs, 'itksnap')).toBe(true);
    expect(isCompatibleSelection(inputs)).toBe(false);
    expect(isCompatibleSelection([inputs[0], dataset('track/tck')], 'itksnap')).toBe(false);
    expect(isCompatibleSelection([inputs[0], dataset('mask', '02')], 'itksnap')).toBe(false);
    expect(isCompatibleSelection([inputs[0], inputs[0], inputs[2]], 'itksnap')).toBe(false);
    expect(
        layerFiles(inputs[1], ['fa.nii.gz', 'md.nii', 'fa.mif', 'tensor.nii.gz', 'v1.nii.gz'], 'itksnap').map(
            (file) => file.path
        )
    ).toEqual(['fa.nii.gz', 'md.nii']);
    const segmentation = layerFiles(inputs[2], ['mask.nii.gz', 'key.txt'], 'itksnap');
    expect(segmentation).toHaveLength(1);
    expect(segmentation[0].role).toBe('segmentation');
    const base = layerFiles(inputs[0], ['t1.nii.gz'], 'itksnap')[0];
    expect(() => validateScene({ version: 1, layers: [base, ...segmentation] }, 'itksnap')).not.toThrow();
    expect(() => validateScene({ version: 1, layers: [base, ...segmentation] })).toThrow();
    expect(() =>
        validateScene({ version: 1, layers: [base, { ...segmentation[0], path: 'mask.mif' }] }, 'itksnap')
    ).toThrow(/NIfTI/);
    expect(layerFiles(dataset('anat/t2w'), ['t2.nii.gz'], 'itksnap')[0].role).toBe('overlay');
});

it.each(['parcellation/volume', 'neuro/parcellation/volume'])(
    'offers volumetric parcellation %s as an ITK-SNAP segmentation',
    (name) => {
        const inputs = [dataset('anat/t1w'), dataset(name)];
        expect(isCompatibleSelection(inputs, 'itksnap')).toBe(true);
        expect(isCompatibleSelection(inputs, 'mrview')).toBe(false);
        const files = layerFiles(inputs[1], ['parc.nii.gz', 'label.json', 'surface.gii'], 'itksnap');
        expect(files).toHaveLength(1);
        expect(files[0]).toMatchObject({ path: 'parc.nii.gz', role: 'segmentation' });
        expect(isCompatibleSelection([inputs[0], dataset(name, '02')], 'itksnap')).toBe(false);
        expect(isCompatibleSelection([inputs[0], dataset('parcellation/surface')], 'itksnap')).toBe(false);
    }
);

it('supports DWI bases and T1/DWI image pairs with viewer-specific layers', () => {
    for (const name of ['dwi', 'neuro/dwi']) {
        const dwi = dataset(name);
        for (const viewer of ['mrview', 'itksnap'] as const) {
            expect(isCompatibleSelection([dwi, dataset('tensor')], viewer)).toBe(true);
            expect(isCompatibleSelection([dataset('anat/t1w'), dwi], viewer)).toBe(true);
            expect(isCompatibleSelection([dwi, dataset('tensor', '02')], viewer)).toBe(false);
            expect(isCompatibleSelection([dwi, { ...dwi, _id: 'second' }], viewer)).toBe(false);
            const files = layerFiles(dwi, ['dwi.nii.gz', 'dwi.bvals', 'dwi.bvecs'], viewer, dwi._id);
            expect(files.map(({ path, role }) => ({ path, role }))).toEqual([{ path: 'dwi.nii.gz', role: 'base' }]);
            const t1Overlay = layerFiles(dataset('anat/t1w'), ['t1.nii.gz'], viewer, dwi._id);
            expect(t1Overlay[0].role).toBe('overlay');
            expect(() => validateScene({ version: 1, layers: [...files, ...t1Overlay] }, viewer)).not.toThrow();
            expect(layerFiles(dwi, ['dwi.nii.gz'], viewer, 'anat/t1w')[0].role).toBe('overlay');
        }
        expect(isCompatibleSelection([dwi, dataset('track/tck')])).toBe(true);
        expect(isCompatibleSelection([dwi, dataset('track/tck')], 'itksnap')).toBe(false);
        for (const type of ['mask', 'parcellation/volume']) {
            expect(isCompatibleSelection([dwi, dataset(type)], 'itksnap')).toBe(true);
            expect(isCompatibleSelection([dwi, dataset(type)])).toBe(false);
        }
        expect(layerFiles(dwi, ['dwi.mif'], 'itksnap', dwi._id)).toEqual([]);
    }
});

it.each(['tcks', 'neuro/tcks'])('loads selected bundle files from %s with anatomy and tensor', (type) => {
    const bundles = dataset(type);
    const inputs = [dataset('anat/t1w'), bundles, dataset('tensor')];
    expect(COMBO_TYPES).toContain(type);
    expect(isCompatibleSelection(inputs)).toBe(true);
    expect(selectionError(inputs)).toBe('');
    expect(isCompatibleSelection(inputs, 'itksnap')).toBe(false);
    expect(isCompatibleSelection([inputs[0], dataset(type, '02')])).toBe(false);
    const files = layerFiles(bundles, [
        { name: 'tracts/left.tck', size: 100 },
        { name: 'tracts/right.tck', size: 200 },
        { name: 'tracts/left.tck', size: 100 },
        { name: 'tracts/index.json', size: 50 },
    ]);
    expect(files.map(({ path, role }) => ({ path, role }))).toEqual([
        { path: 'tracts/left.tck', role: 'tract' },
        { path: 'tracts/right.tck', role: 'tract' },
    ]);
    expect(sceneSize(files)).toEqual({ bytes: 300, unknown: 0 });
    expect(layerFiles(bundles, ['tracts/left.tck'], 'itksnap')).toEqual([]);
    expect(() =>
        validateScene({
            version: 1,
            layers: [...layerFiles(inputs[0], ['t1.nii.gz']), ...files, ...layerFiles(inputs[2], ['fa.nii.gz'])],
        })
    ).not.toThrow();
});

it.each(['csd', 'neuro/csd'])('supports %s ODFs with T1 or a scalar tensor background', (name) => {
    const csd = dataset(name),
        t1 = dataset('anat/t1w'),
        tensor = dataset('tensor');
    expect(COMBO_TYPES).toContain(name);
    for (const inputs of [
        [t1, csd],
        [csd, tensor],
        [t1, tensor, csd],
    ]) {
        expect(isCompatibleSelection(inputs)).toBe(true);
        expect(isCompatibleSelection(inputs, 'itksnap')).toBe(false);
        expect(selectionError(inputs)).toBe('');
    }
    expect(isCompatibleSelection([csd])).toBe(false);
    expect(isCompatibleSelection([tensor, dataset(name, '02')])).toBe(false);
    const odfs = layerFiles(csd, ['lmax8.nii.gz', 'nested/lmax6.mif', 'response.txt', 'fa.nii.gz']);
    expect(odfs.map(({ path, role }) => [path, role])).toEqual([
        ['lmax8.nii.gz', 'odf'],
        ['nested/lmax6.mif', 'odf'],
    ]);
    const scalars = layerFiles(tensor, ['fa.nii.gz', 'rd.nii.gz', 'tensor.nii.gz', 'v1.nii.gz'], 'mrview', tensor._id);
    expect(scalars.map(({ path, role }) => [path, role])).toEqual([
        ['fa.nii.gz', 'base'],
        ['rd.nii.gz', 'base'],
    ]);
    expect(() => validateScene({ version: 1, layers: [scalars[0], ...odfs] })).not.toThrow();
    expect(layerFiles(csd, ['lmax8.nii.gz'], 'itksnap')).toEqual([]);
});
