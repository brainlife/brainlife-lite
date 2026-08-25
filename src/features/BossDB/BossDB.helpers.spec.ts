import { IBossDBCollection } from '@/models/BossDB.model';
import { resolveBossDBSourceConfig } from './BossDB.helpers';

function collection(overrides: Partial<IBossDBCollection>): IBossDBCollection {
    return {
        id: 'catalog-id',
        name: 'Test',
        locations: [],
        collections: [],
        neuroglancer: { Name: '', URI: '' },
        doi: '',
        public: true,
        date: '',
        hero: '',
        media: '',
        species: [],
        brainloc: '',
        blurb: '',
        publications: [],
        links: [],
        description: [],
        tags: [],
        segmentation: [],
        connectomes: [],
        dataTypes: [],
        status: '',
        ...overrides,
    };
}

describe('resolveBossDBSourceConfig', () => {
    it('uses the physical collection segment from a channel location instead of the catalog id', () => {
        const resolved = resolveBossDBSourceConfig(
            collection({
                id: 'schroeder2025',
                locations: [
                    {
                        protocol: 'https',
                        server: 'api.bossdb.io',
                        uri: 'schroeder2024/exp/em',
                        xs: [],
                        ys: [],
                        zs: [],
                        res: 0,
                    },
                ],
                collections: ['bossdb://schroeder2024'],
            })
        );

        expect(resolved.prefix).toBe('schroeder2024/');
        expect(resolved.locations[0].uri).toBe('schroeder2024/exp/em');
    });

    it('preserves case from the BossDB metadata', () => {
        const resolved = resolveBossDBSourceConfig(
            collection({ id: 'maher_briegel2023', collections: ['bossdb://MaherBriegel2023'] })
        );

        expect(resolved.prefix).toBe('MaherBriegel2023/');
    });

    it('can recover the S3 root from Neuroglancer metadata', () => {
        const resolved = resolveBossDBSourceConfig(
            collection({
                id: 'alias',
                neuroglancer: {
                    Name: 'View',
                    URI: 'https://neuroglancer.bossdb.io/#!%7B%22source%22%3A%22precomputed%3A%2F%2Fs3%3A%2F%2Fbossdb-open-data%2FPhysicalRoot%2Fexp%2Fchannel%22%7D',
                },
            })
        );

        expect(resolved.prefixes).toContain('PhysicalRoot/');
    });
});
