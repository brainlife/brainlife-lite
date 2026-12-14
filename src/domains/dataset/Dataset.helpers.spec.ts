import { IDatasetLite } from '@/domains/dataset/datasetQueries';
import { IApp } from '@/domains/app/App.model';
import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';
import {
    buildDataPath,
    DATA_FILTER_PARAMS,
    dataTableFiltersStateToSearchParams,
    EMPTY_DATA_TABLE_FILTERS,
    getCopyErrorMessage,
    getDatasetSourceLabel,
} from './Dataset.helpers';

const makeDataset = (overrides: Record<string, unknown>) => overrides as unknown as IDatasetLite;
const appsMap = new Map<string | undefined, IApp>([['app-1', { _id: 'app-1', name: 'FreeSurfer' } as IApp]]);

describe('getDatasetSourceLabel', () => {
    it('returns the app name when the producing app is known', () => {
        const dataset = makeDataset({ prov: { task: { name: 'task', config: { _app: 'app-1' } } } });
        expect(getDatasetSourceLabel(dataset, appsMap)).toBe('FreeSurfer');
    });

    it('resolves a populated app object by its id', () => {
        const dataset = makeDataset({ prov: { task: { name: 'task', config: { _app: { _id: 'app-1' } } } } });
        expect(getDatasetSourceLabel(dataset, appsMap)).toBe('FreeSurfer');
    });

    it('falls back to the task name when the app is not in the map', () => {
        const dataset = makeDataset({ prov: { task: { name: 'app-dtiinit', config: { _app: 'missing' } } } });
        expect(getDatasetSourceLabel(dataset, appsMap)).toBe('app-dtiinit');
    });

    it('falls back to the task name when the app object has no id', () => {
        const dataset = makeDataset({ prov: { task: { name: 'app-dtiinit', config: { _app: {} } } } });
        expect(getDatasetSourceLabel(dataset, appsMap)).toBe('app-dtiinit');
    });

    it('returns an empty string when the app is unknown and there is no task name', () => {
        const dataset = makeDataset({ prov: { task: { config: { _app: 'missing' } } } });
        expect(getDatasetSourceLabel(dataset, appsMap)).toBe('');
    });

    it('prefers the app over the upload label when both apply', () => {
        const dataset = makeDataset({ prov: { task: { name: 'upload.nifti', config: { _app: 'app-1' } } } });
        expect(getDatasetSourceLabel(dataset, appsMap)).toBe('FreeSurfer');
    });

    it('labels uploaded datasets', () => {
        const dataset = makeDataset({ prov: { task: { name: 'upload.nifti' } } });
        expect(getDatasetSourceLabel(dataset, appsMap)).toBe('Uploaded Data');
    });

    it('labels datasets copied from datalad with their path', () => {
        const dataset = makeDataset({
            storage: 'copy',
            storage_config: { storage: 'datalad', storage_config: { path: 'ds000001/sub-01' } },
        });
        expect(getDatasetSourceLabel(dataset, appsMap)).toBe('Datalad ds000001/sub-01');
    });

    it('labels datasets copied from another project with the project name', () => {
        const dataset = makeDataset({ storage: 'copy', storage_config: { project: { name: 'Source Project' } } });
        expect(getDatasetSourceLabel(dataset, appsMap)).toBe('Source Project');
    });

    it('falls back to the description', () => {
        const dataset = makeDataset({ desc: 'Manually imported' });
        expect(getDatasetSourceLabel(dataset, appsMap)).toBe('Manually imported');
    });

    it('returns an empty string when nothing identifies the source', () => {
        expect(getDatasetSourceLabel(makeDataset({}), new Map())).toBe('');
    });
});

describe('dataTableFiltersStateToSearchParams', () => {
    it('writes only prefixed filters and preserves unrelated params', () => {
        const prev = new URLSearchParams('foo=bar&datatable_subject=old&processeditor_nodeId=node-1');
        const next = dataTableFiltersStateToSearchParams(prev, {
            subject: 'sub-01',
            annotations: 'qc',
        });
        expect(next.get('foo')).toBe('bar');
        expect(next.get('processeditor_nodeId')).toBe('node-1');
        expect(next.get(DATA_FILTER_PARAMS.subject)).toBe('sub-01');
        expect(next.get(DATA_FILTER_PARAMS.annotations)).toBe('qc');
        expect(next.get(DATA_FILTER_PARAMS.session)).toBeNull();
        expect(next.get('subject')).toBeNull();
    });

    it('removes prefixed filter params when filters are empty', () => {
        const prev = new URLSearchParams(
            'datatable_subject=sub-01&datatable_session=ses-02&foo=bar&processeditor_nodeId=node-1'
        );
        const next = dataTableFiltersStateToSearchParams(prev, EMPTY_DATA_TABLE_FILTERS);
        expect(next.get('foo')).toBe('bar');
        expect(next.get('processeditor_nodeId')).toBe('node-1');
        for (const param of Object.values(DATA_FILTER_PARAMS)) {
            expect(next.get(param)).toBeNull();
        }
    });
});

describe('buildDataPath', () => {
    it('builds the data path without search when filters are empty', () => {
        expect(buildDataPath('project-1')).toBe('/projects/project-1/data');
        expect(buildDataPath('project-1', {}, null)).toBe('/projects/project-1/data');
    });

    it('includes a dataset id in the path', () => {
        expect(buildDataPath('project-1', {}, 'dataset-9')).toBe('/projects/project-1/data/dataset-9');
    });

    it('appends prefixed filter query params', () => {
        expect(
            buildDataPath('project-1', {
                subject: 'sub-01',
                session: 'ses-02',
                datatype: 'dt-1',
                source: 'preprocessed',
                annotations: 'qc',
            })
        ).toBe(
            '/projects/project-1/data?datatable_subject=sub-01&datatable_session=ses-02&datatable_datatype=dt-1&datatable_source=preprocessed&datatable_annotations=qc'
        );
    });

    it('combines dataset id and filters', () => {
        expect(buildDataPath('project-1', { subject: 'sub-01' }, 'dataset-9')).toBe(
            '/projects/project-1/data/dataset-9?datatable_subject=sub-01'
        );
    });
});

function axiosFailure(data: unknown) {
    const config = { headers: new AxiosHeaders() };
    return new AxiosError(
        'failed',
        'ERR_BAD_REQUEST',
        config,
        {},
        { status: 400, statusText: '', headers: {}, config, data }
    );
}

describe('getCopyErrorMessage', () => {
    it('uses the message from an axios error response', () => {
        expect(getCopyErrorMessage(axiosFailure({ message: 'Project is full', errors: ['x'] }))).toBe(
            'Project is full'
        );
    });

    it('joins the errors array when the response has no message', () => {
        expect(getCopyErrorMessage(axiosFailure({ errors: ['one', 'two'] }))).toBe('one, two');
    });

    it('falls back for an axios error with an empty response body', () => {
        expect(getCopyErrorMessage(axiosFailure({}))).toBe('There was an error adding data');
    });

    it('falls back for a non-axios error', () => {
        expect(getCopyErrorMessage(new Error('boom'))).toBe('There was an error adding data');
    });
});
