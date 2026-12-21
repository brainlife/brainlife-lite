import type { IDatasetDetail } from '@/domains/dataset/datasetQueries';
import { buildDatasetForm, buildDatasetMetaForSave, emptyDatasetForm } from './DatasetModal.helpers';

const dataset = {
    meta: { subject: '01', session: 'a', run: 2 },
    tags: ['x'],
    desc: 'hello',
} as unknown as IDatasetDetail;

describe('buildDatasetForm', () => {
    it('moves subject and session out of the meta JSON', () => {
        expect(buildDatasetForm(dataset)).toEqual({
            metaWithoutSubjectOrSession: JSON.stringify({ run: 2 }, undefined, 4),
            subject: '01',
            session: 'a',
            annotations: ['x'],
            description: 'hello',
        });
    });

    it('falls back to empty values without a dataset', () => {
        expect(buildDatasetForm(undefined)).toEqual({ ...emptyDatasetForm, metaWithoutSubjectOrSession: '{}' });
    });
});

describe('buildDatasetMetaForSave', () => {
    it('sets the subject and the session from their fields', () => {
        expect(
            buildDatasetMetaForSave({
                ...emptyDatasetForm,
                metaWithoutSubjectOrSession: '{"run":2}',
                subject: '01',
                session: 'a',
            })
        ).toEqual({ run: 2, subject: '01', session: 'a' });
    });

    it('keeps the subject and session of a dataset saved without edits', () => {
        expect(buildDatasetMetaForSave(buildDatasetForm(dataset))).toEqual({ subject: '01', session: 'a', run: 2 });
    });

    it('drops the session when it is empty', () => {
        expect(
            buildDatasetMetaForSave({
                ...emptyDatasetForm,
                metaWithoutSubjectOrSession: '{"session":"old"}',
                subject: '01',
            })
        ).toEqual({ subject: '01' });
    });

    it('throws on invalid JSON', () => {
        expect(() => buildDatasetMetaForSave({ ...emptyDatasetForm, metaWithoutSubjectOrSession: '{' })).toThrow();
    });
});
