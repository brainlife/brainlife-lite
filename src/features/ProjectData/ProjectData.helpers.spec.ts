import { IDatasetLite } from '@/domains/dataset/datasetQueries';
import { IApp } from '@/domains/app/App.model';
import { describe, expect, it } from 'vitest';
import { getDatasetSourceLabel } from './ProjectData.helpers';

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
