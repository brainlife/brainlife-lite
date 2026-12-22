import type { IDatasetDetail } from '@/domains/dataset/datasetQueries';

export interface IDatasetForm {
    metaWithoutSubjectOrSession: string;
    subject: string;
    session: string;
    annotations: string[]; // formerly known a tags
    description: string;
}

export const emptyDatasetForm: IDatasetForm = {
    metaWithoutSubjectOrSession: '',
    subject: '',
    session: '',
    annotations: [],
    description: '',
};

export function buildDatasetForm(dataset: IDatasetDetail | null | undefined): IDatasetForm {
    const meta = { ...(dataset?.meta || {}) };
    // It's too annoying to manage separate state for subject and session AS WELL AS
    // maintaining the meta state via the JSONEditor (what if the JSON is invalid and the subject changes?)
    // so lets just take them out and add them back in at the end
    if (meta.subject) delete meta.subject;
    if (meta.session) delete meta.session;

    return {
        metaWithoutSubjectOrSession: JSON.stringify(meta, undefined, 4),
        subject: dataset?.meta?.subject ?? '',
        session: dataset?.meta?.session ?? '',
        annotations: dataset?.tags ?? [],
        description: dataset?.desc ?? '',
    };
}

/** Throws when the meta JSON in the form does not parse. */
export function buildDatasetMetaForSave(form: IDatasetForm) {
    const meta = JSON.parse(form.metaWithoutSubjectOrSession) as NonNullable<IDatasetDetail['meta']>;
    meta.subject = form.subject;
    if (form.session === '') delete meta.session;
    else meta.session = form.session;
    return meta;
}
