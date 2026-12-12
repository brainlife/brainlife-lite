import { describe, expect, it } from 'vitest';
import { buildVirtualDatasetRegistrationRequest } from './useRegisterVirtualDatasets';

describe('buildVirtualDatasetRegistrationRequest', () => {
    it('sends per-asset datatype choices in a mixed DANDI batch', () => {
        const request = buildVirtualDatasetRegistrationRequest({
            provider: 'dandi',
            project: 'project-id',
            dandiset: '000724',
            version: 'draft',
            assetIds: ['raw', 'gt', 'nwb'],
            assetDatatypes: { raw: '6aa9af7fdeee1367b4399845', gt: '5a281aee2c214c9ba83ce620', unselected: 'ignored' },
        });
        expect(request.body).toEqual({
            project: 'project-id',
            dandiset: '000724',
            version: 'draft',
            assets: [
                { asset_id: 'raw', datatype: '6aa9af7fdeee1367b4399845' },
                { asset_id: 'gt', datatype: '5a281aee2c214c9ba83ce620' },
                { asset_id: 'nwb' },
            ],
        });
    });
    it('maps DANDI asset IDs to the deployed Warehouse contract', () => {
        expect(
            buildVirtualDatasetRegistrationRequest({
                provider: 'dandi',
                project: 'project-id',
                dandiset: '000003',
                version: '0.260218.2052',
                assetIds: ['asset-1', 'asset-2'],
            })
        ).toEqual({
            endpoint: 'dataset/external/dandi',
            body: {
                project: 'project-id',
                dandiset: '000003',
                version: '0.260218.2052',
                assets: [{ asset_id: 'asset-1' }, { asset_id: 'asset-2' }],
            },
        });
    });

    it('maps EMBER asset IDs to the deployed Warehouse contract', () => {
        expect(
            buildVirtualDatasetRegistrationRequest({
                provider: 'ember',
                project: 'project-id',
                dandiset: '000527',
                version: '0.260823.2042',
                assetIds: ['asset-1'],
            }).endpoint
        ).toBe('dataset/external/ember');
    });

    it('maps BossDB channels to collection/experiment/channel identities', () => {
        expect(
            buildVirtualDatasetRegistrationRequest({
                provider: 'bossdb',
                project: 'project-id',
                collection: 'wildenberg2025',
                channels: [
                    { experiment: 'hglamp_peem', channel: 'em' },
                    { experiment: 'other', channel: 'em' },
                ],
            })
        ).toEqual({
            endpoint: 'dataset/external/bossdb',
            body: {
                project: 'project-id',
                collection: 'wildenberg2025',
                channels: [
                    { experiment: 'hglamp_peem', channel: 'em' },
                    { experiment: 'other', channel: 'em' },
                ],
            },
        });
    });
});
