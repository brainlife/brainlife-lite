import { EDatasetStatus, IDataset } from '@/domains/dataset/Dataset.model';
import { layerKey, SceneLayer } from '@/features/ProjectData/compatibleViewerScene';
import { describe, expect, it } from 'vitest';
import {
    buildScene,
    chooseBaseFileChoices,
    getInitialBaseId,
    getInitialShowTensorOnStart,
    getLayerSections,
    getLayerSectionText,
    getSceneSummaryText,
    getSelectionProblem,
    isLayerEnabledByDefault,
} from './CompatibleViewerDialog.helpers';

const dataset = (id: string, name: string, subject = '01'): IDataset => ({
    _id: id,
    datatype: { name },
    meta: { subject },
    status: EDatasetStatus.ARCHIVED,
    storage: 's3fs',
    tags: [id],
});
const layer = (datasetId: string, path: string, role: SceneLayer['role'], size?: number): SceneLayer => ({
    datasetId,
    path,
    role,
    size,
    label: path,
});

const t1 = dataset('t1', 'neuro/anat/t1w');
const dwi = dataset('dwi', 'neuro/dwi');
const tensor = dataset('tensor', 'neuro/tensor');
const tract = dataset('tract', 'neuro/track/tck');

describe('initial state', () => {
    it('prefers a T1w as the base, then a base-role dataset, then a base candidate', () => {
        expect(getInitialBaseId([dwi, t1], 'mrview')).toBe('t1');
        expect(getInitialBaseId([tract, dwi], 'mrview')).toBe('dwi');
        expect(getInitialBaseId([tract, tensor], 'mrview')).toBe('tensor');
        expect(getInitialBaseId([tract], 'mrview')).toBe('');
    });

    it('shows the tensor on start when an overlay is chosen or several bases are', () => {
        expect(getInitialShowTensorOnStart([t1, tensor], 'mrview')).toBe(true);
        expect(getInitialShowTensorOnStart([t1, dwi], 'mrview')).toBe(true);
        expect(getInitialShowTensorOnStart([t1, tract], 'mrview')).toBe(false);
    });

    it('lists the layer sections for each viewer', () => {
        expect(getLayerSections('mrview')).toEqual(['overlay', 'tract', 'odf']);
        expect(getLayerSections('itksnap')).toEqual(['overlay', 'segmentation']);
    });
});

describe('isLayerEnabledByDefault', () => {
    const base = layer('t1', 'a.nii.gz', 'base');
    const otherBase = layer('dwi', 'b.nii.gz', 'base');
    const all = [base, otherBase];

    it('enables only the first base file', () => {
        expect(isLayerEnabledByDefault(base, all, [t1, dwi])).toBe(true);
        expect(isLayerEnabledByDefault(otherBase, all, [t1, dwi])).toBe(false);
    });

    it('enables segmentation, tract and non-tensor layers, and only FA for tensors', () => {
        const selected = [t1, tensor];
        expect(isLayerEnabledByDefault(layer('t1', 'x.nii.gz', 'overlay'), [], selected)).toBe(true);
        expect(isLayerEnabledByDefault(layer('tensor', 'adc.nii.gz', 'overlay'), [], selected)).toBe(false);
        expect(isLayerEnabledByDefault(layer('tensor', 'dti_fa.nii.gz', 'overlay'), [], selected)).toBe(true);
        expect(isLayerEnabledByDefault(layer('tensor', 'adc.nii.gz', 'segmentation'), [], selected)).toBe(true);
        expect(isLayerEnabledByDefault(layer('tensor', 'adc.nii.gz', 'tract'), [], selected)).toBe(true);
    });
});

describe('buildScene', () => {
    const segmentation = layer('mask', 'm.nii.gz', 'segmentation');

    it('turns a segmentation into an overlay only for ITK-SNAP datasets set to additional image', () => {
        expect(buildScene([segmentation], { mask: true }, true, false).layers[0].role).toBe('overlay');
        expect(buildScene([segmentation], { mask: false }, true, false).layers[0].role).toBe('segmentation');
        expect(buildScene([segmentation], { mask: true }, false, false).layers[0].role).toBe('segmentation');
    });

    it('keeps the version and the tensor-on-start flag', () => {
        expect(buildScene([], {}, false, true)).toEqual({ version: 1, layers: [], showTensorOnStart: true });
    });
});

describe('chooseBaseFileChoices', () => {
    it('marks only the chosen base file as enabled', () => {
        const first = layer('t1', 'a.nii.gz', 'base');
        const second = layer('t1', 'b.nii.gz', 'base');
        const overlay = layer('t1', 'c.nii.gz', 'overlay');
        expect(chooseBaseFileChoices([first, second, overlay], layerKey(second))).toEqual({
            [layerKey(first)]: false,
            [layerKey(second)]: true,
        });
    });
});

describe('getSelectionProblem', () => {
    const files = [layer('t1', 'a.nii.gz', 'base'), layer('tract', 't.tck', 'tract')];
    const goodScene = { version: 1 as const, layers: files };
    const args = {
        initialDatasets: [t1, tract],
        viewer: 'mrview' as const,
        selected: [t1, tract],
        availableFiles: files,
        scene: goodScene,
        isFilesSettled: true,
    };

    it('is empty for a valid selection', () => {
        expect(getSelectionProblem(args)).toBe('');
    });

    it('reports more than one subject', () => {
        expect(getSelectionProblem({ ...args, initialDatasets: [t1, dataset('x', 'neuro/dwi', '02')] })).toBe(
            'Choose datasets from exactly one subject.'
        );
    });

    it('reports unsupported datatypes per viewer', () => {
        const unsupported = [t1, dataset('bad', 'other')];
        expect(getSelectionProblem({ ...args, initialDatasets: unsupported })).toBe(
            'Choose anat/t1w, dwi, tensor, track/tck, tcks, and csd datasets only.'
        );
        expect(getSelectionProblem({ ...args, initialDatasets: unsupported, viewer: 'itksnap' })).toBe(
            'Choose T1w, DWI, T2w, tensor, mask, or parcellation datasets only.'
        );
    });

    it('falls back to the selection error', () => {
        expect(getSelectionProblem({ ...args, selected: [] })).toMatch(/^Select a T1w or DWI image/);
    });

    it('names selected datasets without files once files have settled', () => {
        const problem = getSelectionProblem({ ...args, availableFiles: [files[0]] });
        expect(problem).toBe(
            'No supported image files were found in: tract (tract). Try refreshing the file list or deselect these datasets.'
        );
    });

    it('returns the scene validation message', () => {
        expect(getSelectionProblem({ ...args, scene: { version: 1, layers: [files[0]] } })).toMatch(
            /^Choose one T1w, DWI, or scalar tensor base/
        );
    });

    it('skips file checks while files are still loading', () => {
        expect(getSelectionProblem({ ...args, availableFiles: [], isFilesSettled: false })).toBe('');
    });
});

describe('getLayerSectionText', () => {
    it.each([
        ['overlay', false, 'Additional images', 'tensor'],
        ['overlay', true, 'Additional images', 'additional image'],
        ['tract', false, 'Tractography', 'tract'],
        ['odf', false, 'CSD fiber orientations', 'CSD'],
        ['segmentation', true, 'Masks and parcellations', 'segmentation'],
    ] as const)('%s (itk: %s)', (role, isItk, heading, emptyLabel) => {
        const text = getLayerSectionText(role, isItk);
        expect(text.heading).toBe(heading);
        expect(text.emptyLabel).toBe(emptyLabel);
        expect(text.description.length).toBeGreaterThan(0);
    });
});

describe('getLayerSectionText description', () => {
    it.each([
        ['overlay', false, 'Select a dataset, then choose the images to load.'],
        ['overlay', true, 'Select a dataset, then choose the images to load.'],
        ['tract', false, 'Select the bundles you want to explore alongside the anatomy.'],
        ['odf', false, 'Select CSD lmax files to display as spherical-harmonic ODFs over the background image.'],
        ['segmentation', true, 'Choose how to open each mask or parcellation. Segmentation is selected by default.'],
    ] as const)('explains the %s section (itk: %s)', (role, isItk, description) => {
        expect(getLayerSectionText(role, isItk).description).toBe(description);
    });
});

describe('getSceneSummaryText', () => {
    const layers = [layer('a', 'a', 'base', 1024), layer('b', 'b', 'overlay', 1024), layer('c', 'c', 'overlay')];

    it('counts non-base images for MrView', () => {
        expect(getSceneSummaryText(layers, { bytes: 2048, unknown: 1 }, false)).toBe(
            '2 images, CSD files, and tracts · 2.0 KiB + unknown sizes'
        );
    });

    it('pluralises per role for ITK-SNAP', () => {
        expect(getSceneSummaryText(layers, { bytes: 2048, unknown: 0 }, true)).toBe(
            '1 base image · 2 additional images · 0 segmentations · 2.0 KiB'
        );
    });
});
