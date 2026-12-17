import { describe, expect, it } from 'vitest';
import { getDatasetDownloadLinks } from './DownloadDatasetButton.helpers';

const api = 'https://api.test/warehouse/';

describe('getDatasetDownloadLinks', () => {
    it('returns no links without a dataset', () => {
        expect(getDatasetDownloadLinks(undefined, 'token', api)).toEqual({});
    });

    it('links the dataset archive with the jwt in the at query', () => {
        const links = getDatasetDownloadLinks({ _id: 'ds1', storage: 'wrangler' }, 'a.b.c', api);
        expect(links.dataset).toBe('https://api.test/warehouse/dataset/download/ds1?at=a.b.c');
    });

    it('has no dataset link when signed out or when the dataset has no storage', () => {
        expect(getDatasetDownloadLinks({ _id: 'ds1', storage: 'wrangler' }, undefined, api).dataset).toBeUndefined();
        expect(getDatasetDownloadLinks({ _id: 'ds1' }, 'token', api).dataset).toBeUndefined();
    });

    it('links provenance.json and reproduce.sh only when the dataset has provenance', () => {
        expect(getDatasetDownloadLinks({ _id: 'ds1', storage: 'wrangler' }, 'token', api)).toEqual({
            dataset: 'https://api.test/warehouse/dataset/download/ds1?at=token',
        });

        const links = getDatasetDownloadLinks({ _id: 'ds1', prov: { task_id: 't1' } }, undefined, api);
        expect(links.provenance).toBe('https://api.test/warehouse/dataset/prov/ds1');
        expect(links.reproduceScript).toBe('https://api.test/warehouse/dataset/provscript/ds1');
    });

    it('links the App code zip at the commit that made the dataset', () => {
        const links = getDatasetDownloadLinks(
            { _id: 'ds1', prov: { task: { service: 'brainlife/app-dtiinit', commit_id: 'abc123' } } },
            undefined,
            api
        );
        expect(links.appCode).toBe('https://github.com/brainlife/app-dtiinit/archive/abc123.zip');
    });

    it('has no App code link without a commit id', () => {
        const links = getDatasetDownloadLinks(
            { _id: 'ds1', prov: { task: { service: 'brainlife/app-dtiinit' } } },
            undefined,
            api
        );
        expect(links.appCode).toBeUndefined();
    });
});
