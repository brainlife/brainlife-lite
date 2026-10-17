import { IApp, IDataType } from '@/models/App.model';
import { describe, expect, it } from 'vitest';
import { collectRequiredIoDatatypes } from './PopularDatatypes.helpers';

function buildDatatype(overrides: Partial<IDataType> = {}): IDataType {
    return {
        _id: 'datatype-1',
        name: 'neuro/anat/t1w',
        ...overrides,
    };
}

function buildApp(overrides: Partial<IApp> = {}): IApp {
    return {
        _id: 'app-1',
        name: 'App',
        desc: 'An app',
        inputs: [],
        outputs: [],
        ...overrides,
    };
}

describe('collectRequiredIoDatatypes', () => {
    it('collects required inputs and outputs and skips optional ones', () => {
        const requiredInput = buildDatatype({ _id: 't1', name: 'neuro/anat/t1w' });
        const optionalInput = buildDatatype({ _id: 't2', name: 'neuro/anat/t2w' });
        const requiredOutput = buildDatatype({ _id: 'fs', name: 'neuro/freesurfer' });

        const datatypes = collectRequiredIoDatatypes([
            buildApp({
                inputs: [
                    { datatype: requiredInput, optional: false },
                    { datatype: optionalInput, optional: true },
                ],
                outputs: [{ datatype: requiredOutput }],
            }),
        ]);

        expect(datatypes.map((datatype) => datatype._id)).toEqual(['t1', 'fs']);
    });

    it('keeps the first copy of a datatype used by more than one app', () => {
        const t1 = buildDatatype({ _id: 't1', name: 'neuro/anat/t1w', desc: 'first' });
        const t1Again = buildDatatype({ _id: 't1', name: 'neuro/anat/t1w', desc: 'second' });

        const datatypes = collectRequiredIoDatatypes([
            buildApp({ _id: 'app-1', outputs: [{ datatype: t1 }] }),
            buildApp({ _id: 'app-2', inputs: [{ datatype: t1Again }] }),
        ]);

        expect(datatypes).toEqual([t1]);
    });

    it('skips deprecated and removed apps, and unresolved datatype ids', () => {
        const kept = buildDatatype({ _id: 'kept', name: 'neuro/dwi' });

        const datatypes = collectRequiredIoDatatypes([
            buildApp({ deprecated_by: 'replacement', inputs: [{ datatype: buildDatatype({ _id: 'old' }) }] }),
            buildApp({ removed: true, inputs: [{ datatype: buildDatatype({ _id: 'gone' }) }] }),
            buildApp({ inputs: [{ datatype: 'datatype-id-only' }], outputs: [{ datatype: kept }] }),
        ]);

        expect(datatypes.map((datatype) => datatype._id)).toEqual(['kept']);
    });

    it('keeps six datatypes from the most popular apps', () => {
        const apps = Array.from({ length: 8 }, (_, index) =>
            buildApp({
                _id: `app-${index}`,
                outputs: [{ datatype: buildDatatype({ _id: `dt-${index}`, name: `name-${index}` }) }],
            })
        );

        const datatypes = collectRequiredIoDatatypes(apps);

        expect(datatypes.map((datatype) => datatype._id)).toEqual([
            'dt-0',
            'dt-1',
            'dt-2',
            'dt-3',
            'dt-4',
            'dt-5',
        ]);
    });
});
