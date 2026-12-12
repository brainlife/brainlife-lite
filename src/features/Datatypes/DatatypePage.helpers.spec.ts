import { IApp } from '@/domains/app/App.model';
import { IDataset } from '@/domains/dataset/Dataset.model';
import { describe, expect, it } from 'vitest';
import {
    identifiabilityColor,
    tierColor,
    canCreateDatatype,
    canEditDatatype,
    datatypeSchema,
    formatAppsCount,
    formatIdentifiability,
    formatStandards,
    formatTier,
    getDatatypeAppRole,
    getFileViewerId,
    getSampleDatasetLabel,
    getSampleDatasetPath,
    getVisualizerLabel,
} from './DatatypePage.helpers';

function app(overrides: Partial<IApp> & Pick<IApp, '_id'>): IApp {
    return {
        name: 'App',
        desc: '',
        inputs: [],
        outputs: [],
        ...overrides,
    };
}

describe('getDatatypeAppRole', () => {
    it('returns null when the app does not use the datatype', () => {
        expect(getDatatypeAppRole(app({ _id: 'app-1' }), 'dt-1')).toBeNull();
    });

    it('returns input, output, or both from populated or id datatypes', () => {
        expect(
            getDatatypeAppRole(app({ _id: 'app-1', inputs: [{ datatype: { _id: 'dt-1', name: 'T1' } }] }), 'dt-1')
        ).toBe('input');
        expect(getDatatypeAppRole(app({ _id: 'app-2', outputs: [{ datatype: 'dt-1' }] }), 'dt-1')).toBe('output');
        expect(
            getDatatypeAppRole(
                app({
                    _id: 'app-3',
                    inputs: [{ datatype: 'dt-1' }],
                    outputs: [{ datatype: { _id: 'dt-1' } }],
                }),
                'dt-1'
            )
        ).toBe('both');
    });
});

describe('getSampleDatasetLabel', () => {
    it('prefers the description, then subject and session, then the id', () => {
        const dataset: IDataset = { _id: 'ds-1', desc: 'Example T1', meta: { subject: 'sub-01' } };
        expect(getSampleDatasetLabel(dataset, 'ds-1')).toBe('Example T1');
        expect(getSampleDatasetLabel({ _id: 'ds-1', meta: { subject: 'sub-01', session: 'ses-01' } }, 'ds-1')).toBe(
            'sub-01 / ses-01'
        );
        expect(getSampleDatasetLabel({ _id: 'ds-1' }, 'missing')).toBe('ds-1');
        expect(getSampleDatasetLabel(undefined, 'missing')).toBe('missing');
    });
});

describe('getSampleDatasetPath', () => {
    it('links to the project data page when the dataset has a project', () => {
        expect(getSampleDatasetPath({ _id: 'ds-1', project: 'proj-1' })).toBe('/projects/proj-1/data/ds-1');
        expect(
            getSampleDatasetPath({ _id: 'ds-1', project: { _id: 'proj-2', name: 'Study' } as IDataset['project'] })
        ).toBe('/projects/proj-2/data/ds-1');
        expect(getSampleDatasetPath({ _id: 'ds-1' })).toBeUndefined();
    });
});

describe('getFileViewerId', () => {
    it('returns the file viewer id from the ui key or name', () => {
        expect(getFileViewerId([{ _id: 'ui-raw', ui: 'raw', name: 'File Viewer' }])).toBe('ui-raw');
        expect(getFileViewerId([{ _id: 'ui-files', name: 'File Viewer' }])).toBe('ui-files');
        expect(getFileViewerId([{ _id: 'ui-nii', ui: 'niivue', name: 'Niivue' }])).toBeUndefined();
        expect(getFileViewerId(undefined)).toBeUndefined();
    });
});

describe('canCreateDatatype', () => {
    it('allows only the datatype.create warehouse role', () => {
        expect(canCreateDatatype(['datatype.create'])).toBe(true);
        expect(canCreateDatatype(['admin', 'datatype.create'])).toBe(true);
        expect(canCreateDatatype(['admin'])).toBe(false);
        expect(canCreateDatatype(undefined)).toBe(false);
    });
});

describe('canEditDatatype', () => {
    it('allows warehouse admins and listed datatype administrators', () => {
        expect(canEditDatatype({ admins: ['22'] }, 22, undefined)).toBe(true);
        expect(canEditDatatype({ admins: [] }, 9, ['admin'])).toBe(true);
        expect(canEditDatatype({ admins: ['22'] }, 9, ['user'])).toBe(false);
        expect(canEditDatatype(undefined, 22, ['admin'])).toBe(false);
    });
});

describe('getVisualizerLabel', () => {
    it('uses the name, then the ui key, then a raw id', () => {
        expect(getVisualizerLabel({ _id: 'ui-1', name: 'NiiVue', ui: 'niivue' })).toBe('NiiVue');
        expect(getVisualizerLabel({ _id: 'ui-1', ui: 'niivue' })).toBe('niivue');
        expect(getVisualizerLabel('ui-1')).toBe('ui-1');
    });
});

describe('standard, governance and apps lines', () => {
    it('lists standards with their relation, a file format without one', () => {
        expect(
            formatStandards([
                { name: 'BIDS', relation: 'partial' },
                { name: 'MNE', relation: 'format' },
            ])
        ).toBe('BIDS (partial) · MNE');
        expect(formatStandards([])).toBe('');
        expect(formatStandards(undefined)).toBe('');
    });

    it('says the tier with its label', () => {
        expect(formatTier({ tier: 2, tier_label: 'pseudonymised participant-level' })).toBe(
            'Tier 2, pseudonymised participant-level (default)'
        );
        expect(formatTier(undefined)).toBe('');
    });

    it('says the consensus class, or that it is not rated', () => {
        expect(formatIdentifiability({ class: 'DISTINCTIVE', label: 'EEG/MEG raw and preprocessed signals' })).toBe(
            'DISTINCTIVE (EEG/MEG raw and preprocessed signals)'
        );
        expect(formatIdentifiability({ class: 'not rated' })).toBe('Not rated by the expert consensus');
        expect(formatIdentifiability(undefined)).toBe('');
    });

    it('counts apps on each side', () => {
        expect(formatAppsCount({ input: 1, output: 0 })).toBe('Input to 1 App · output of none');
        expect(formatAppsCount({ input: 3, output: 2 })).toBe('Input to 3 Apps · output of 2 Apps');
        expect(formatAppsCount(undefined)).toBe('');
    });
});

describe('datatypeSchema', () => {
    it('keeps what an agent needs, in a fixed order, without internal ids', () => {
        const schema = datatypeSchema({
            _id: 'dt-1',
            name: 'neuro/anat/t1w',
            desc: 'T1-weighted MRI.',
            admins: ['41'],
            files: [{ _id: 'f-1', id: 't1', filename: 't1.nii.gz', required: true, desc: 'The volume.' }],
            datatype_tags: [{ _id: 'tag-1', datatype_tag: 'acpc', desc: 'ACPC aligned.' }],
            standards: [{ name: 'BIDS', relation: 'equivalent' }],
            governance: { tier: 3, tier_label: 'directly identifiable or traceable' },
            apps: { input: 180, output: 59 },
            uis: ['ui-1'],
        });
        expect(Object.keys(schema)).toEqual([
            'id',
            'name',
            'desc',
            'files',
            'datatype_tags',
            'standards',
            'governance',
            'apps',
        ]);
        expect(schema.id).toBe('dt-1');
        expect(schema.files).toEqual([{ id: 't1', filename: 't1.nii.gz', required: true, desc: 'The volume.' }]);
        expect(schema.datatype_tags).toEqual([{ datatype_tag: 'acpc', desc: 'ACPC aligned.' }]);
    });

    it('leaves out fields the datatype does not have', () => {
        expect(datatypeSchema({ _id: 'dt-2', name: 'neuro/old', files: [] })).toEqual({
            id: 'dt-2',
            name: 'neuro/old',
            files: [],
        });
    });
});

describe('governance colours', () => {
    it('colours the tier from low to high risk', () => {
        expect([1, 2, 3, 4, 5].map(tierColor)).toEqual(['success', 'success', 'warning', 'error', 'error']);
        expect(tierColor(undefined)).toBe('secondary');
    });

    it('colours the consensus class, grey when not rated', () => {
        expect(identifiabilityColor('IDENTIFIABLE')).toBe('error');
        expect(identifiabilityColor('DISTINCTIVE')).toBe('warning');
        expect(identifiabilityColor('LOW LIKELIHOOD')).toBe('success');
        expect(identifiabilityColor('not rated')).toBe('secondary');
    });
});
