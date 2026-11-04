import { getPublicationReleaseNameError } from '@/features/Publications/publicationReleases.helpers';

describe('getPublicationReleaseNameError', () => {
    it('requires a name', () => {
        expect(getPublicationReleaseNameError([{ name: '  ' }], 0)).toBe('Release name is required');
    });

    it('rejects a name that matches another release', () => {
        expect(getPublicationReleaseNameError([{ name: 'Release 1' }, { name: ' release 1 ' }], 1)).toBe(
            'Release name already exists'
        );
    });

    it('allows a unique name', () => {
        expect(getPublicationReleaseNameError([{ name: 'Release 1' }, { name: 'Release 2' }], 1)).toBe('');
    });
});
