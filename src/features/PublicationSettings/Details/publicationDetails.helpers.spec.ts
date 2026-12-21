import { describe, expect, it } from 'vitest';
import { contactIdsFor, getPublicationDetailsFieldErrors, profilesForContacts } from './publicationDetails.helpers';

describe('getPublicationDetailsFieldErrors', () => {
    it('requires a title, subtitle, and at least one author', () => {
        expect(getPublicationDetailsFieldErrors({ name: '  ', desc: '', authors: [{ fullname: 'Ada' }] })).toEqual({
            title: 'Title is required',
            subtitle: 'Subtitle is required',
            authors: 'Authors are required',
        });
    });

    it('accepts trimmed title, subtitle, and an author with a sub', () => {
        expect(
            getPublicationDetailsFieldErrors({
                name: ' Sample ',
                desc: ' Short description ',
                authors: [{ sub: 101 }],
            })
        ).toEqual({
            title: '',
            subtitle: '',
            authors: '',
        });
    });
});

describe('contactIdsFor', () => {
    it('collects unique subs from authors and contributors and skips missing ones', () => {
        expect(
            contactIdsFor(
                [{ sub: 1, fullname: 'A' }, { fullname: 'B' }],
                [
                    { sub: 1, fullname: 'A' },
                    { sub: 2, fullname: 'C' },
                ]
            )
        ).toEqual(['1', '2']);
        expect(contactIdsFor()).toEqual([]);
        expect(contactIdsFor([{ sub: 3, fullname: 'D' }])).toEqual(['3']);
    });

    it('accepts null authors or contributors from the API', () => {
        expect(contactIdsFor(null as never, [{ sub: 2, fullname: 'C' }])).toEqual(['2']);
        expect(contactIdsFor([{ sub: 1, fullname: 'A' }], null as never)).toEqual(['1']);
    });
});

describe('profilesForContacts', () => {
    it('prefers a loaded profile, falls back to the contact, and skips contacts without a sub', () => {
        const profile = { sub: 1, fullname: 'Loaded' };
        const result = profilesForContacts(
            [{ sub: 1, fullname: 'Old' }, { sub: 2, fullname: 'Fallback' }, { fullname: 'None' }],
            [profile as never]
        );
        expect(result.map((entry) => entry.fullname)).toEqual(['Loaded', 'Fallback']);
        expect(profilesForContacts(undefined, undefined)).toEqual([]);
    });
});
